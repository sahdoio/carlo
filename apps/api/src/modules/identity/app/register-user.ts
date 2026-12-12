import { Fields } from '../../../shared/domain/validation.js';
import type { PasswordHasher, UserRepository } from '../domain/ports.js';
import {
  NAME_MAX,
  PASSWORD_MAX,
  PASSWORD_MIN,
  type User,
  isValidEmail,
  normalizeEmail,
} from '../domain/user.js';

export type RegisterUserInput = {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
};

/** Creates an account. */
export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: RegisterUserInput): Promise<User> {
    const name = input.name.trim();
    const email = normalizeEmail(input.email);
    const passwordLength = [...input.password].length;

    const fields = new Fields();
    if (!name) fields.add('name', 'identity.name_required');
    else if ([...name].length > NAME_MAX) fields.add('name', 'identity.name_too_long');
    if (!email) fields.add('email', 'identity.email_required');
    else if (!isValidEmail(email)) fields.add('email', 'identity.email_invalid');
    if (!input.password) fields.add('password', 'identity.password_required');
    else if (passwordLength < PASSWORD_MIN) fields.add('password', 'identity.password_too_short');
    else if (passwordLength > PASSWORD_MAX) fields.add('password', 'identity.password_too_long');
    if (input.password !== input.passwordConfirmation) {
      fields.add('passwordConfirmation', 'identity.password_confirmation_mismatch');
    }
    fields.throwIfAny();

    const passwordHash = await this.hasher.hash(input.password);
    return this.users.create({ name, email, passwordHash });
  }
}
