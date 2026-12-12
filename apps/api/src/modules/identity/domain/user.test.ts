import { describe, expect, it } from 'vitest';
import { isValidEmail, normalizeEmail } from './user.js';

describe('identity domain: emails', () => {
  it('normalizes emails', () => {
    expect(normalizeEmail('  Ana@Email.COM ')).toBe('ana@email.com');
  });

  it.each(['ana@email.com', 'a.b+c@sub.domain.com.br'])('accepts %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });

  it.each([
    '',
    'ana',
    'ana@',
    '@email.com',
    'ana@email',
    'a na@email.com',
    'a@b@c.com',
    'ana@.com',
  ])('rejects %j', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});
