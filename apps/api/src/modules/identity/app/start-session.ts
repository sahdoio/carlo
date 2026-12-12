import type { Clock } from '../../../shared/domain/clock.js';
import type { SessionRepository, TokenGenerator } from '../domain/ports.js';
import { type Session, sessionExpiry } from '../domain/session.js';

/** The token goes to the client once; only its digest is stored. */
export type StartedSession = {
  token: string;
  session: Session;
};

export class StartSession {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(userId: string): Promise<StartedSession> {
    const token = this.tokens.generate();
    const session = await this.sessions.create({
      userId,
      tokenDigest: this.tokens.digest(token),
      expiresAt: sessionExpiry(this.clock.now()),
    });

    return { token, session };
  }
}
