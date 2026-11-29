import argon2 from 'argon2';
import crypto from 'node:crypto';
import type { CookieOptions, Request, Response } from 'express';

export const SESSION_COOKIE_NAME = 'se_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// Precomputed Argon2id dummy hash used to keep login verification timing consistent
// when a submitted username does not exist.
const DUMMY_ARGON2_HASH =
  '$argon2id$v=19$m=65536,t=3,p=1$c2Nob29sZXhwbG9yZXJkdW1teQ$4h+7f3O5w1Q8rJ6mP2tY9zK1vL3nX5bM7qW0eR2yT4u';

export async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 1,
  });
}

export async function verifyPassword(
  storedHash: string | null,
  candidatePassword: string,
): Promise<boolean> {
  const hashToCheck = storedHash || DUMMY_ARGON2_HASH;
  try {
    const valid = await argon2.verify(hashToCheck, candidatePassword);
    return Boolean(storedHash) && valid;
  } catch {
    return false;
  }
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function isHttpsRequest(req: Request): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string') {
    return forwardedProto.split(',')[0].trim() === 'https';
  }
  return req.secure;
}

export function getSessionCookieOptions(req: Request): CookieOptions {
  const isHttps = isHttpsRequest(req);
  if (isHttps) {
    return {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      maxAge: SESSION_TTL_MS,
      path: '/',
    };
  }
  return {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: SESSION_TTL_MS,
    path: '/',
  };
}

export function setSessionCookie(req: Request, res: Response, rawToken: string): void {
  res.cookie(SESSION_COOKIE_NAME, rawToken, getSessionCookieOptions(req));
}

export function clearSessionCookie(req: Request, res: Response): void {
  const options = getSessionCookieOptions(req);
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    partitioned: options.partitioned,
    path: '/',
  });
}
