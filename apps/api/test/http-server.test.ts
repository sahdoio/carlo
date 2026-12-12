import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestApp } from './support/http.js';

describe('HTTP server', () => {
  let api: TestApp;

  beforeEach(async () => {
    api = await createTestApp();
  });
  afterEach(() => api.close());

  it('GET /api/health is public and checks the database', async () => {
    const response = await request(api.server).get('/api/health').expect(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('echoes the request id, or creates one', async () => {
    const given = await request(api.server).get('/api/health').set('x-request-id', 'abc-123');
    expect(given.headers['x-request-id']).toBe('abc-123');

    const created = await request(api.server).get('/api/health');
    expect(created.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('answers unknown routes with the standard error', async () => {
    const response = await request(api.server).get('/api/nothing-here').expect(404);
    expect(response.body).toEqual({
      error: { code: 'http.not_found', message: 'Não encontramos o que você procurou.' },
    });
  });
});
