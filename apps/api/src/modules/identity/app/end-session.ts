import type { SessionRepository, TokenGenerator } from '../domain/ports.js';

/** Revokes the session of a token; ending an unknown token is not an error. */
export class EndSession {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenGenerator,
  ) {}

  async execute(token: string): Promise<void> {
    await this.sessions.deleteByDigest(this.tokens.digest(token));
  }
}
