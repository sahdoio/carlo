import { createHash, randomBytes } from 'node:crypto';
import type { TokenGenerator } from '../domain/ports.js';

/** 256 random bits, base64url; stored as a SHA-256 digest. */
export class RandomTokens implements TokenGenerator {
  generate(): string {
    return randomBytes(32).toString('base64url');
  }

  digest(token: string): Uint8Array {
    return createHash('sha256').update(token).digest();
  }
}
