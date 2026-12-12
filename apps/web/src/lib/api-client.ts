// The only module that calls the API from the browser. Requests go to the same-origin /api/*
// (rewritten to the NestJS API), so the session cookie is first-party and needs no CORS.
// Responses are parsed with the schemas of @carlo/contracts.
import {
  type ApiError,
  ApiErrorSchema,
  AuthResponseSchema,
  type SignInRequest,
  type SignUpRequest,
  type User,
} from '@carlo/contracts';

export type AuthResult = { ok: true; user: User } | { ok: false; error: ApiError['error'] };

const unexpected: ApiError['error'] = {
  code: 'http.internal_error',
  message: 'Algo deu errado do nosso lado. Tente de novo em instantes.',
};

// Writes must be application/json: the API refuses anything else (CSRF defence).
function sendJson(path: string, method: 'POST' | 'DELETE', body: unknown): Promise<Response> {
  return fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}

async function readAuth(response: Response): Promise<AuthResult> {
  const body: unknown = await response.json().catch(() => null);
  if (response.ok) {
    const parsed = AuthResponseSchema.safeParse(body);
    return parsed.success ? { ok: true, user: parsed.data.user } : { ok: false, error: unexpected };
  }
  const parsed = ApiErrorSchema.safeParse(body);
  return { ok: false, error: parsed.success ? parsed.data.error : unexpected };
}

/** POST /api/users: creates the account and starts its session. Throws on network failure. */
export async function signUp(input: SignUpRequest): Promise<AuthResult> {
  return readAuth(await sendJson('/users', 'POST', input));
}

/** POST /api/session: signs in. Throws on network failure. */
export async function signIn(input: SignInRequest): Promise<AuthResult> {
  return readAuth(await sendJson('/session', 'POST', input));
}

/** DELETE /api/session: signs out; idempotent. Throws on failure. */
export async function signOut(): Promise<void> {
  const response = await sendJson('/session', 'DELETE', {});
  if (!response.ok) throw new Error(`sign out failed: ${response.status}`);
}
