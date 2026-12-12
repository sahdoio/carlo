import { DomainError } from './errors.js';

/** Message keys per field: `{ email: ['identity.email_invalid'] }`. */
export type FieldErrors = Record<string, string[]>;

/** The failure every module returns for invalid input. */
export class ValidationError extends DomainError {
  readonly kind = 'invalid';

  constructor(readonly fields: FieldErrors) {
    super('validation.failed');
  }
}

/** Collects field errors, then throws them all at once. */
export class Fields {
  private readonly errors: FieldErrors = {};

  add(field: string, key: string): void {
    (this.errors[field] ??= []).push(key);
  }

  throwIfAny(): void {
    if (Object.keys(this.errors).length > 0) throw new ValidationError(this.errors);
  }
}
