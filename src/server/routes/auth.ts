import { eq } from 'drizzle-orm';
import { Router, type Request, type Response } from 'express';
import { db } from '../../db/index.ts';
import { sessions, userPreferences, users } from '../../db/schema.ts';
import { LoginRateLimiter } from '../../utils/rateLimit.ts';
import {
  formatZodError,
  loginSchema,
  registerSchema,
  themeSchema,
} from '../../utils/validation.ts';
import {
  clearSessionCookie,
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  SESSION_TTL_MS,
  setSessionCookie,
  verifyPassword,
} from '../auth.ts';
import { requireAuth, type AuthRequest } from '../middleware.ts';

export const authRouter = Router();

const loginRateLimiter = new LoginRateLimiter(5, 15 * 60 * 1000);

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

authRouter.post('/auth/register', async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const { username, password } = parsed.data;
  const usernameLower = username.toLowerCase();

  try {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.usernameLower, usernameLower))
      .limit(1);

    if (existing.length > 0) {
      res.status(409).json({ error: 'That username is already taken.' });
      return;
    }

    const passwordHash = await hashPassword(password);
    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    const createdUser = await db.transaction(async (tx) => {
      const [insertedUser] = await tx
        .insert(users)
        .values({
          username,
          usernameLower,
          passwordHash,
        })
        .returning({
          id: users.id,
          username: users.username,
        });

      await tx.insert(userPreferences).values({
        userId: insertedUser.id,
        theme: 'light',
      });

      await tx.insert(sessions).values({
        tokenHash,
        userId: insertedUser.id,
        expiresAt,
      });

      return insertedUser;
    });

    setSessionCookie(req, res, rawToken);
    res.status(201).json({
      user: {
        id: createdUser.id,
        username: createdUser.username,
      },
      preferences: {
        theme: 'light',
      },
      sessionToken: rawToken,
    });
  } catch (error: unknown) {
    const pgCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? (error as { code?: string }).code
        : undefined;
    if (pgCode === '23505') {
      res.status(409).json({ error: 'That username is already taken.' });
      return;
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Unable to create account right now.' });
  }
});

authRouter.post('/auth/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: formatZodError(parsed.error) });
    return;
  }

  const { username, password } = parsed.data;
  const usernameLower = username.toLowerCase();
  const rateKey = `${getClientIp(req)}:${usernameLower}`;

  const decision = loginRateLimiter.check(rateKey);
  if (!decision.allowed) {
    res.setHeader('Retry-After', String(decision.retryAfterSeconds));
    res.status(429).json({
      error: `Too many failed login attempts. Please try again in ${Math.ceil(decision.retryAfterSeconds / 60)} minute(s).`,
    });
    return;
  }

  try {
    const rows = await db
      .select({
        id: users.id,
        username: users.username,
        passwordHash: users.passwordHash,
        theme: userPreferences.theme,
      })
      .from(users)
      .leftJoin(userPreferences, eq(userPreferences.userId, users.id))
      .where(eq(users.usernameLower, usernameLower))
      .limit(1);

    const userRow = rows[0];
    const isValid = await verifyPassword(
      userRow ? userRow.passwordHash : null,
      password,
    );

    if (!userRow || !isValid) {
      const afterFail = loginRateLimiter.recordFailure(rateKey);
      if (!afterFail.allowed) {
        res.setHeader('Retry-After', String(afterFail.retryAfterSeconds));
        res.status(429).json({
          error: `Too many failed login attempts. Please try again in ${Math.ceil(afterFail.retryAfterSeconds / 60)} minute(s).`,
        });
        return;
      }
      res.status(401).json({ error: 'Invalid username or password.' });
      return;
    }

    loginRateLimiter.reset(rateKey);

    const rawToken = generateSessionToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await db.insert(sessions).values({
      tokenHash,
      userId: userRow.id,
      expiresAt,
    });

    setSessionCookie(req, res, rawToken);
    res.json({
      user: {
        id: userRow.id,
        username: userRow.username,
      },
      preferences: {
        theme: userRow.theme === 'dark' ? 'dark' : 'light',
      },
      sessionToken: rawToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

authRouter.post(
  '/auth/logout',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    try {
      if (req.sessionTokenHash) {
        await db
          .delete(sessions)
          .where(eq(sessions.tokenHash, req.sessionTokenHash));
      }
      clearSessionCookie(req, res);
      res.json({ ok: true });
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json({ error: 'Unable to log out right now.' });
    }
  },
);

authRouter.get('/auth/session', async (req: Request, res: Response) => {
  const { extractSessionToken } = await import('../middleware.ts');
  const { and, gt } = await import('drizzle-orm');
  const rawToken = extractSessionToken(req);
  if (!rawToken) {
    res.json({ authenticated: false, user: null, preferences: null });
    return;
  }

  const tokenHash = hashSessionToken(rawToken);
  try {
    const now = new Date();
    const rows = await db
      .select({
        userId: users.id,
        username: users.username,
        theme: userPreferences.theme,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .leftJoin(userPreferences, eq(userPreferences.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
      .limit(1);

    if (rows.length === 0) {
      res.json({ authenticated: false, user: null, preferences: null });
      return;
    }

    const row = rows[0];
    res.json({
      authenticated: true,
      user: {
        id: row.userId,
        username: row.username,
      },
      preferences: {
        theme: row.theme === 'dark' ? 'dark' : 'light',
      },
      sessionToken: rawToken,
    });
  } catch (error) {
    console.error('Session check error:', error);
    res.status(500).json({ error: 'Unable to check session right now.' });
  }
});

authRouter.get('/auth/me', requireAuth, (req: AuthRequest, res: Response) => {
  if (!req.authUser) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  res.json({
    user: {
      id: req.authUser.id,
      username: req.authUser.username,
    },
    preferences: {
      theme: req.authUser.theme,
    },
  });
});

authRouter.patch(
  '/preferences/theme',
  requireAuth,
  async (req: AuthRequest, res: Response) => {
    const parsed = themeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: formatZodError(parsed.error) });
      return;
    }

    if (!req.authUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { theme } = parsed.data;

    try {
      await db
        .insert(userPreferences)
        .values({
          userId: req.authUser.id,
          theme,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: userPreferences.userId,
          set: {
            theme,
            updatedAt: new Date(),
          },
        });

      res.json({ theme });
    } catch (error) {
      console.error('Theme update error:', error);
      res.status(500).json({ error: 'Unable to save theme preference.' });
    }
  },
);
