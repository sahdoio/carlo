import { hash, verify } from '@node-rs/argon2';
import type { PasswordHasher } from '../domain/ports.js';

/** argon2id with the library's defaults (m=19 MiB, t=2, p=1, the OWASP baseline). */
export class Argon2Hasher implements PasswordHasher {
  private decoy: Promise<string> | undefined;

  hash(password: string): Promise<string> {
    return hash(password);
  }

  verify(password: string, passwordHash: string): Promise<boolean> {
    return verify(passwordHash, password);
  }

  async verifyAgainstDecoy(password: string): Promise<void> {
    this.decoy ??= hash('decoy password for unknown emails');
    await verify(await this.decoy, password);
  }
}
