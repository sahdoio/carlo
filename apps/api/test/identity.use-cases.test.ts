import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { UseCases } from '../src/modules/identity/app/index.js';
import {
  EmailTakenError,
  InvalidCredentialsError,
  UnauthenticatedError,
} from '../src/modules/identity/domain/errors.js';
import { SESSION_TTL_MS } from '../src/modules/identity/domain/session.js';
import { identityDeps } from '../src/modules/identity/index.js';
import { ValidationError } from '../src/shared/domain/validation.js';
import { PrismaService } from '../src/shared/infra/prisma/prisma.service.js';
import { FixedClock } from './support/clock.js';
import { resetDatabase, testConfig } from './support/database.js';

const ana = {
  name: '  Ana Souza ',
  email: ' Ana@Email.com ',
  password: 'secret-pass-1',
  passwordConfirmation: 'secret-pass-1',
};

describe('identity use cases (real PostgreSQL)', () => {
  const prisma = new PrismaService(testConfig());
  let clock: FixedClock;
  let identity: UseCases;

  beforeAll(() => prisma.$connect());
  afterAll(() => prisma.$disconnect());

  beforeEach(async () => {
    await resetDatabase(prisma);
    clock = new FixedClock();
    identity = new UseCases(identityDeps(prisma, clock));
  });

  describe('RegisterUser', () => {
    it('creates the account with a trimmed name, a normalized email and a hashed password', async () => {
      const user = await identity.registerUser.execute(ana);

      expect(user).toMatchObject({ name: 'Ana Souza', email: 'ana@email.com' });
      const row = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
      expect(row.passwordHash).toMatch(/^\$argon2id\$/);
      expect(row.passwordHash).not.toContain(ana.password);
    });

    it('refuses an email already in use, whatever its case', async () => {
      await identity.registerUser.execute(ana);

      await expect(
        identity.registerUser.execute({ ...ana, email: 'ANA@email.com' }),
      ).rejects.toBeInstanceOf(EmailTakenError);
    });

    it('reports every invalid field at once', async () => {
      const failure = await identity.registerUser
        .execute({ name: ' ', email: 'ana', password: 'short', passwordConfirmation: 'other' })
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(ValidationError);
      expect((failure as ValidationError).fields).toEqual({
        name: ['identity.name_required'],
        email: ['identity.email_invalid'],
        password: ['identity.password_too_short'],
        passwordConfirmation: ['identity.password_confirmation_mismatch'],
      });
    });

    it('limits the name and the password length', async () => {
      const long = 'a'.repeat(129);
      const failure = await identity.registerUser
        .execute({ ...ana, name: 'n'.repeat(121), password: long, passwordConfirmation: long })
        .catch((error: unknown) => error);

      expect((failure as ValidationError).fields).toEqual({
        name: ['identity.name_too_long'],
        password: ['identity.password_too_long'],
      });
    });
  });

  describe('LogIn', () => {
    it('accepts the right password with any email case', async () => {
      const registered = await identity.registerUser.execute(ana);

      const user = await identity.logIn.execute({ email: 'ANA@EMAIL.COM', password: ana.password });

      expect(user.id).toBe(registered.id);
    });

    it('fails alike for a wrong password and an unknown email', async () => {
      await identity.registerUser.execute(ana);

      await expect(
        identity.logIn.execute({ email: ana.email, password: 'wrong-password' }),
      ).rejects.toBeInstanceOf(InvalidCredentialsError);
      await expect(
        identity.logIn.execute({ email: 'nobody@email.com', password: ana.password }),
      ).rejects.toBeInstanceOf(InvalidCredentialsError);
    });

    it('requires email and password', async () => {
      const failure = await identity.logIn
        .execute({ email: '', password: '' })
        .catch((error: unknown) => error);

      expect((failure as ValidationError).fields).toEqual({
        email: ['identity.email_required'],
        password: ['identity.password_required'],
      });
    });
  });

  describe('sessions', () => {
    it('stores only the digest of the token and resolves the person behind it', async () => {
      const user = await identity.registerUser.execute(ana);

      const { token, session } = await identity.startSession.execute(user.id);

      expect(session.expiresAt.getTime() - clock.now().getTime()).toBe(SESSION_TTL_MS);
      const row = await prisma.session.findUniqueOrThrow({ where: { id: session.id } });
      expect(Buffer.from(row.tokenDigest).toString('base64url')).not.toBe(token);
      expect(await identity.currentUser.execute(token)).toEqual(user);
    });

    it('rejects an unknown token and an expired session', async () => {
      const user = await identity.registerUser.execute(ana);
      const { token } = await identity.startSession.execute(user.id);

      await expect(identity.currentUser.execute('unknown')).rejects.toBeInstanceOf(
        UnauthenticatedError,
      );
      clock.advance(SESSION_TTL_MS);
      await expect(identity.currentUser.execute(token)).rejects.toBeInstanceOf(
        UnauthenticatedError,
      );
    });

    it('revokes a session on sign-out, and only that one', async () => {
      const user = await identity.registerUser.execute(ana);
      const phone = await identity.startSession.execute(user.id);
      const laptop = await identity.startSession.execute(user.id);

      await identity.endSession.execute(phone.token);
      await identity.endSession.execute(phone.token);

      await expect(identity.currentUser.execute(phone.token)).rejects.toBeInstanceOf(
        UnauthenticatedError,
      );
      expect(await identity.currentUser.execute(laptop.token)).toEqual(user);
    });
  });
});
