import { Fields } from '../../../shared/domain/validation.js';
import { InvalidCredentialsError } from '../domain/errors.js';
import type { PasswordHasher, UserRepository } from '../domain/ports.js';
import { type User, normalizeEmail } from '../domain/user.js';

export type LogInInput = {
  email: string;
  password: string;
};

/** Checks credentials. An unknown email and a wrong password fail alike, in the same time. */
export class LogIn {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: LogInInput): Promise<User> {
    const email = normalizeEmail(input.email);

    const fields = new Fields();
    if (!email) fields.add('email', 'identity.email_required');
    if (!input.password) fields.add('password', 'identity.password_required');
    fields.throwIfAny();

    const credentials = await this.users.findCredentials(email);
    if (!credentials) {
      await this.hasher.verifyAgainstDecoy(input.password);
      throw new InvalidCredentialsError();
    }
    if (!(await this.hasher.verify(input.password, credentials.passwordHash))) {
      throw new InvalidCredentialsError();
    }

    return credentials.user;
  }
}
