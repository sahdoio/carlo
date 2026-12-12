import { SESSION_COOKIE, SESSION_TRANSPORT_HEADER } from '@carlo/contracts';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp } from './support/http.js';

const ana = {
  name: 'Ana',
  email: 'ana@email.com',
  password: 'secret-pass-1',
  passwordConfirmation: 'secret-pass-1',
};
const bruno = { ...ana, name: 'Bruno', email: 'bruno@email.com' };

function cookieOf(response: request.Response): string {
  const header = response.headers['set-cookie'] as unknown as string[] | undefined;
  const cookie = header?.find((value) => value.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) throw new Error('no session cookie');
  return cookie.split(';')[0] ?? '';
}

describe('identity HTTP', () => {
  let api: TestApp;

  beforeEach(async () => {
    api = await createTestApp();
  });
  afterEach(() => api.close());

  describe('POST /api/users (sign up)', () => {
    it('201 with the user and an HttpOnly session cookie', async () => {
      const response = await request(api.server).post('/api/users').send(ana).expect(201);

      expect(response.body).toEqual({
        user: {
          id: expect.any(String),
          name: 'Ana',
          email: 'ana@email.com',
          createdAt: expect.any(String),
        },
      });
      const header = (response.headers['set-cookie'] as unknown as string[]).join(';');
      expect(header).toContain('HttpOnly');
      expect(header).toContain('SameSite=Lax');
      expect(header).not.toContain('Secure');
    });

    it('409 for an email in use, with the message in pt-BR', async () => {
      await request(api.server).post('/api/users').send(ana).expect(201);

      const response = await request(api.server).post('/api/users').send(ana).expect(409);

      expect(response.body).toEqual({
        error: { code: 'identity.email_taken', message: 'Já existe uma conta com esse e-mail.' },
      });
    });

    it('422 with the messages per field', async () => {
      const response = await request(api.server)
        .post('/api/users')
        .send({ email: 'ana' })
        .expect(422);

      expect(response.body.error.code).toBe('validation.failed');
      expect(response.body.error.fields).toEqual({
        name: ['Informe seu nome.'],
        email: ['Informe um e-mail válido.'],
        password: ['Informe sua senha.'],
      });
    });

    it('400 for a body of the wrong shape or invalid JSON', async () => {
      await request(api.server).post('/api/users').send({ email: 42 }).expect(400);
      const response = await request(api.server)
        .post('/api/users')
        .set('Content-Type', 'application/json')
        .send('{bad')
        .expect(400);
      expect(response.body.error.code).toBe('http.bad_request');
    });

    it('415 for anything but JSON (CSRF defence)', async () => {
      const response = await request(api.server)
        .post('/api/users')
        .type('form')
        .send(ana)
        .expect(415);
      expect(response.body.error.code).toBe('http.unsupported_media_type');
    });

    it('429 after 5 sign-ups from the same client in 10 minutes', async () => {
      for (let attempt = 0; attempt < 5; attempt++) {
        await request(api.server).post('/api/users').send({}).expect(422);
      }

      const response = await request(api.server).post('/api/users').send(ana).expect(429);
      expect(response.body.error.code).toBe('http.too_many_requests');
    });

    it('returns the token in the body, without a cookie, for the bearer transport', async () => {
      const response = await request(api.server)
        .post('/api/users')
        .set(SESSION_TRANSPORT_HEADER, 'bearer')
        .send(ana)
        .expect(201);

      expect(response.headers['set-cookie']).toBeUndefined();
      expect(response.body.session).toEqual({
        token: expect.any(String),
        expiresAt: expect.any(String),
      });
      await request(api.server)
        .get('/api/session')
        .set('Authorization', `Bearer ${response.body.session.token}`)
        .expect(200);
    });
  });

  describe('POST /api/session (sign in)', () => {
    it('200 with a new session; the previous one ends', async () => {
      const signUp = await request(api.server).post('/api/users').send(ana).expect(201);
      const before = cookieOf(signUp);

      const signIn = await request(api.server)
        .post('/api/session')
        .set('Cookie', before)
        .send({ email: 'ANA@email.com', password: ana.password })
        .expect(200);

      expect(signIn.body.user.email).toBe('ana@email.com');
      const after = cookieOf(signIn);
      expect(after).not.toBe(before);
      await request(api.server).get('/api/session').set('Cookie', before).expect(401);
      await request(api.server).get('/api/session').set('Cookie', after).expect(200);
    });

    it('401 with the same message for a wrong password and an unknown email', async () => {
      await request(api.server).post('/api/users').send(ana).expect(201);

      const wrong = await request(api.server)
        .post('/api/session')
        .send({ email: ana.email, password: 'wrong-password' })
        .expect(401);
      const unknown = await request(api.server)
        .post('/api/session')
        .send({ email: 'nobody@email.com', password: ana.password })
        .expect(401);

      expect(wrong.body).toEqual(unknown.body);
      expect(wrong.body.error).toEqual({
        code: 'identity.invalid_credentials',
        message: 'E-mail ou senha incorretos.',
      });
    });

    it('422 without email and password', async () => {
      await request(api.server).post('/api/session').send({}).expect(422);
    });

    it('429 after 10 attempts in a minute', async () => {
      for (let attempt = 0; attempt < 10; attempt++) {
        await request(api.server).post('/api/session').send({}).expect(422);
      }
      await request(api.server).post('/api/session').send({}).expect(429);
    });
  });

  describe('GET /api/session (who is signed in)', () => {
    it('200 with the person of the cookie', async () => {
      const signUp = await request(api.server).post('/api/users').send(ana).expect(201);

      const response = await request(api.server)
        .get('/api/session')
        .set('Cookie', cookieOf(signUp))
        .expect(200);

      expect(response.body.user).toEqual(signUp.body.user);
    });

    it('401 without a session or with an unknown token', async () => {
      const response = await request(api.server).get('/api/session').expect(401);
      expect(response.body.error.code).toBe('identity.unauthenticated');

      await request(api.server)
        .get('/api/session')
        .set('Cookie', `${SESSION_COOKIE}=forged`)
        .expect(401);
      await request(api.server)
        .get('/api/session')
        .set('Authorization', 'Bearer forged')
        .expect(401);
    });
  });

  describe('DELETE /api/session (sign out)', () => {
    it('204, clears the cookie and revokes the session', async () => {
      const signUp = await request(api.server).post('/api/users').send(ana).expect(201);
      const cookie = cookieOf(signUp);

      const response = await request(api.server)
        .delete('/api/session')
        .set('Cookie', cookie)
        .set('Content-Type', 'application/json')
        .expect(204);

      expect((response.headers['set-cookie'] as unknown as string[]).join(';')).toContain(
        `${SESSION_COOKIE}=;`,
      );
      await request(api.server).get('/api/session').set('Cookie', cookie).expect(401);
    });

    it('204 without a session too', async () => {
      await request(api.server)
        .delete('/api/session')
        .set('Content-Type', 'application/json')
        .expect(204);
    });

    it('415 without the JSON content type', async () => {
      await request(api.server).delete('/api/session').expect(415);
    });
  });

  describe('isolation between people', () => {
    it("A's session always resolves to A, and B signing out never ends A's session", async () => {
      const a = await request(api.server).post('/api/users').send(ana).expect(201);
      const b = await request(api.server).post('/api/users').send(bruno).expect(201);

      const asA = await request(api.server).get('/api/session').set('Cookie', cookieOf(a));
      const asB = await request(api.server).get('/api/session').set('Cookie', cookieOf(b));
      expect(asA.body.user.email).toBe(ana.email);
      expect(asB.body.user.email).toBe(bruno.email);

      await request(api.server)
        .delete('/api/session')
        .set('Cookie', cookieOf(b))
        .set('Content-Type', 'application/json')
        .expect(204);

      await request(api.server).get('/api/session').set('Cookie', cookieOf(a)).expect(200);
      await request(api.server).get('/api/session').set('Cookie', cookieOf(b)).expect(401);
    });
  });
});
