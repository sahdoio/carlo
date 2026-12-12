// Server-side read of the signed-in person. It forwards the browser's session cookie straight
// to the API (API_URL), which is the only judge of a session. next/headers only works on the
// server, so importing this from a Client Component fails.
import { SESSION_COOKIE, type User, UserEnvelopeSchema } from '@carlo/contracts';
import { cookies } from 'next/headers';

const apiUrl = process.env.API_URL ?? 'http://localhost:3333';

/** The signed-in person, or null for a visitor, an expired session or an unreachable API. */
export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const response = await fetch(`${apiUrl}/api/session`, {
      headers: { Cookie: `${SESSION_COOKIE}=${token}` },
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const parsed = UserEnvelopeSchema.safeParse(await response.json());

    return parsed.success ? parsed.data.user : null;
  } catch (error) {
    console.error('session lookup failed', error);
    return null;
  }
}
