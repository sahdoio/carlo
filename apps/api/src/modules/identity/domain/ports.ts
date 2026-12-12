import type { NewSession, Session } from './session.js';
import type { Credentials, NewUser, User } from './user.js';

export interface UserRepository {
  /** A taken email throws `EmailTakenError`. */
  create(user: NewUser): Promise<User>;
  findCredentials(email: string): Promise<Credentials | null>;
  findById(id: string): Promise<User | null>;
}

export interface SessionRepository {
  create(session: NewSession): Promise<Session>;
  findByDigest(tokenDigest: Uint8Array): Promise<Session | null>;
  deleteByDigest(tokenDigest: Uint8Array): Promise<void>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  verify(password: string, passwordHash: string): Promise<boolean>;
  /** Spends the time of a real verification, so an unknown email is not faster. */
  verifyAgainstDecoy(password: string): Promise<void>;
}

export interface TokenGenerator {
  /** A new random, URL-safe session token. */
  generate(): string;
  /** What the database stores instead of the token. */
  digest(token: string): Uint8Array;
}
