/**
 * What kind of failure a domain error is. The HTTP layer maps a kind to a status; the domain
 * never knows about HTTP.
 */
export type DomainErrorKind =
  'invalid' | 'conflict' | 'unauthenticated' | 'forbidden' | 'not_found';

/**
 * Base of every expected business failure. `code` is a stable message key, prefixed by module
 * (`identity.email_taken`); the text a person reads lives in the shared catalog.
 */
export abstract class DomainError extends Error {
  abstract readonly kind: DomainErrorKind;

  protected constructor(readonly code: string) {
    super(code);
    this.name = new.target.name;
  }
}
