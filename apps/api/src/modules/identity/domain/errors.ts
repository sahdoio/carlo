import { DomainError } from '../../../shared/domain/errors.js';

export class EmailTakenError extends DomainError {
  readonly kind = 'conflict';

  constructor() {
    super('identity.email_taken');
  }
}

/** Same error, message and timing whether the email is unknown or the password is wrong. */
export class InvalidCredentialsError extends DomainError {
  readonly kind = 'unauthenticated';

  constructor() {
    super('identity.invalid_credentials');
  }
}

/** No session, an unknown token or an expired session. */
export class UnauthenticatedError extends DomainError {
  readonly kind = 'unauthenticated';

  constructor() {
    super('identity.unauthenticated');
  }
}
