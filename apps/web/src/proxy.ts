import { SESSION_COOKIE } from '@carlo/contracts';
import { type NextRequest, NextResponse } from 'next/server';

// Optimistic check: a visitor without a session cookie never reaches a private page. Pages still
// ask the API (lib/session.ts), which rejects expired or revoked sessions.
const PUBLIC_PATHS = ['/login', '/signup'];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.includes(pathname)) return NextResponse.next();
  if (request.cookies.get(SESSION_COOKIE)?.value) return NextResponse.next();

  return NextResponse.redirect(new URL('/login', request.url));
}

export const config = {
  // Never the API rewrite, Next.js internals or files with an extension.
  matcher: ['/((?!api|_next|.*\\..*).*)'],
};
