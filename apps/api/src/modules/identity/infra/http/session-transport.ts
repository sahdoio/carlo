import { SESSION_COOKIE, SESSION_TRANSPORT_HEADER } from '@carlo/contracts';
import type { Request, Response } from 'express';
import { SESSION_TTL_MS } from '../../domain/session.js';

/**
 * How the session token travels. The web app keeps it in an HttpOnly cookie (never readable by
 * JavaScript); the mobile app asks for it in the body and sends `Authorization: Bearer`.
 */
export function sessionToken(request: Request): string | null {
  const authorization = request.headers.authorization;
  if (authorization?.startsWith('Bearer ')) {
    const token = authorization.slice('Bearer '.length).trim();
    if (token) return token;
  }

  for (const pair of (request.headers.cookie ?? '').split(';')) {
    const separator = pair.indexOf('=');
    if (separator > 0 && pair.slice(0, separator).trim() === SESSION_COOKIE) {
      const value = pair.slice(separator + 1).trim();
      if (value) return value;
    }
  }

  return null;
}

export function wantsBearer(request: Request): boolean {
  return request.headers[SESSION_TRANSPORT_HEADER] === 'bearer';
}

export function setSessionCookie(response: Response, token: string, secure: boolean): void {
  response.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: SESSION_TTL_MS,
  });
}

export function clearSessionCookie(response: Response, secure: boolean): void {
  response.clearCookie(SESSION_COOKIE, { httpOnly: true, sameSite: 'lax', secure, path: '/' });
}
