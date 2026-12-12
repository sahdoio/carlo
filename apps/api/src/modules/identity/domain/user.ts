/** A person with an account. Every domain record of other modules carries their `id`. */
export type User = {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
};

export type NewUser = {
  name: string;
  email: string;
  passwordHash: string;
};

/** What sign-in checks a password against. */
export type Credentials = {
  user: User;
  passwordHash: string;
};

export const NAME_MAX = 120;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const EMAIL_MAX = 254;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/** A pragmatic check: one `@`, a local part, a dotted domain, no spaces, at most 254 chars. */
export function isValidEmail(email: string): boolean {
  const at = email.indexOf('@');
  if (at <= 0 || at !== email.lastIndexOf('@')) return false;
  const domain = email.slice(at + 1);

  return (
    email.length <= EMAIL_MAX &&
    domain.includes('.') &&
    !domain.startsWith('.') &&
    !domain.endsWith('.') &&
    !/\s/.test(email)
  );
}
