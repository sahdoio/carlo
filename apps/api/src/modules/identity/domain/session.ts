/** A signed-in device. The token lives only on the client; the database keeps its digest. */
export type Session = {
  id: string;
  userId: string;
  expiresAt: Date;
};

export type NewSession = {
  userId: string;
  tokenDigest: Uint8Array;
  expiresAt: Date;
};

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export function sessionExpiry(now: Date): Date {
  return new Date(now.getTime() + SESSION_TTL_MS);
}
