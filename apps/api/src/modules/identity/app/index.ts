// The identity use cases. `Deps` holds every port; the facade fills it with production adapters
// and tests swap a port (the clock) before building `UseCases`.
import type { Clock } from '../../../shared/domain/clock.js';
import type {
  PasswordHasher,
  SessionRepository,
  TokenGenerator,
  UserRepository,
} from '../domain/ports.js';
import { CurrentUser } from './current-user.js';
import { EndSession } from './end-session.js';
import { LogIn } from './log-in.js';
import { RegisterUser } from './register-user.js';
import { StartSession } from './start-session.js';

export type { LogInInput } from './log-in.js';
export type { RegisterUserInput } from './register-user.js';
export type { StartedSession } from './start-session.js';

export type Deps = {
  users: UserRepository;
  sessions: SessionRepository;
  hasher: PasswordHasher;
  tokens: TokenGenerator;
  clock: Clock;
};

export class UseCases {
  readonly registerUser: RegisterUser;
  readonly logIn: LogIn;
  readonly startSession: StartSession;
  readonly endSession: EndSession;
  readonly currentUser: CurrentUser;

  constructor(deps: Deps) {
    this.registerUser = new RegisterUser(deps.users, deps.hasher);
    this.logIn = new LogIn(deps.users, deps.hasher);
    this.startSession = new StartSession(deps.sessions, deps.tokens, deps.clock);
    this.endSession = new EndSession(deps.sessions, deps.tokens);
    this.currentUser = new CurrentUser(deps.sessions, deps.users, deps.tokens, deps.clock);
  }
}
