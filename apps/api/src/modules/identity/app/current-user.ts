import type { Clock } from '../../../shared/domain/clock.js';
import { UnauthenticatedError } from '../domain/errors.js';
import type { SessionRepository, TokenGenerator, UserRepository } from '../domain/ports.js';
import type { User } from '../domain/user.js';

/** The person behind a session token, if the session exists and has not expired. */
export class CurrentUser {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly users: UserRepository,
    private readonly tokens: TokenGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(token: string): Promise<User> {
    const session = await this.sessions.findByDigest(this.tokens.digest(token));
    if (!session || session.expiresAt <= this.clock.now()) throw new UnauthenticatedError();

    const user = await this.users.findById(session.userId);
    if (!user) throw new UnauthenticatedError();

    return user;
  }
}
