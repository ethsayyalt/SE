import { and, eq, gt } from 'drizzle-orm';
import type { NextFunction, Request, Response } from 'express';
import { db } from '../db/index.ts';
import { sessions, userPreferences, users } from '../db/schema.ts';
import { hashSessionToken, SESSION_COOKIE_NAME } from './auth.ts';

export interface AuthenticatedUser {
  id: number;
  username: string;
  theme: 'light' | 'dark';
}

export interface AuthRequest extends Request {
  authUser?: AuthenticatedUser;
  sessionTokenHash?: string;
}

export function applySecurityHeaders(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()',
  );
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
      ].join('; '),
    );
  }
  next();
}

function getAllowedOriginHosts(req: Request): Set<string> {
  const allowed = new Set<string>();
  const forwardedHost = req.headers['x-forwarded-host'];
  if (typeof forwardedHost === 'string') {
    for (const part of forwardedHost.split(',')) {
      const trimmed = part.trim();
      if (trimmed) allowed.add(trimmed);
    }
  }
  if (typeof req.headers.host === 'string' && req.headers.host.trim()) {
    allowed.add(req.headers.host.trim());
  }
  if (process.env.APP_URL) {
    try {
      allowed.add(new URL(process.env.APP_URL).host);
    } catch {
      // Ignore malformed APP_URL
    }
  }
  return allowed;
}

export function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice('Bearer '.length).trim();
    if (bearer.length >= 32) {
      return bearer;
    }
  }
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length >= 32) {
    return cookieToken;
  }
  return null;
}

export function requireCsrfProtection(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    next();
    return;
  }

  // Requests using an explicit Bearer token held in memory are immune to ambient cookie CSRF.
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  // Custom header triggers CORS preflight (and no cross-origin CORS headers are emitted).
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'XMLHttpRequest') {
    next();
    return;
  }

  const origin = req.headers.origin;
  const allowedHosts = getAllowedOriginHosts(req);
  if (typeof origin === 'string' && allowedHosts.size > 0) {
    try {
      const originHost = new URL(origin).host;
      if (allowedHosts.has(originHost)) {
        next();
        return;
      }
    } catch {
      res.status(403).json({ error: 'Malformed request origin.' });
      return;
    }
  }

  res.status(403).json({ error: 'Missing CSRF protection header.' });
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const rawToken = extractSessionToken(req);
  if (!rawToken) {
    res.status(401).json({ error: 'Authentication required.' });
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
      res.status(401).json({ error: 'Session expired or invalid.' });
      return;
    }

    const row = rows[0];
    req.authUser = {
      id: row.userId,
      username: row.username,
      theme: row.theme === 'dark' ? 'dark' : 'light',
    };
    req.sessionTokenHash = tokenHash;
    next();
  } catch (error) {
    console.error('Session verification failed:', error);
    res.status(500).json({ error: 'Unable to verify session right now.' });
  }
}
