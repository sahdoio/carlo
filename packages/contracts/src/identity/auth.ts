import { z } from 'zod';
import { UserSchema } from './user.js';

/**
 * Request bodies of sign-up and sign-in. They only fix the shape (strings, missing → ''); the
 * rules (email format, password length) live in the API's use cases, so there is one source.
 */
export const SignUpRequestSchema = z.object({
  name: z.string().default(''),
  email: z.string().default(''),
  password: z.string().default(''),
  passwordConfirmation: z.string().default(''),
});

export type SignUpRequest = z.input<typeof SignUpRequestSchema>;

export const SignInRequestSchema = z.object({
  email: z.string().default(''),
  password: z.string().default(''),
});

export type SignInRequest = z.input<typeof SignInRequestSchema>;

/**
 * Clients that cannot keep an HttpOnly cookie (the mobile app) send this header on sign-up and
 * sign-in to receive the session token in the body; they then send `Authorization: Bearer`.
 */
export const SESSION_TRANSPORT_HEADER = 'x-session-transport';
export const SESSION_COOKIE = 'carlo_session';

export const SessionSchema = z.object({
  token: z.string(),
  expiresAt: z.iso.datetime(),
});

/** Sign-up and sign-in response. `session` only for the bearer transport. */
export const AuthResponseSchema = z.object({
  user: UserSchema,
  session: SessionSchema.optional(),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;
