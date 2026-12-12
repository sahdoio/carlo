import { z } from 'zod';

const booleanFlag = z
  .enum(['true', 'false', '1', '0'])
  .default('false')
  .transform((value) => value === 'true' || value === '1');

const EnvSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(3333),
  DATABASE_URL: z.string().min(1),
  SECURE_COOKIES: booleanFlag,
  TRUST_PROXY: booleanFlag,
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
});

/** Everything the API needs from the outside. Built in main.ts (or a test), never read elsewhere. */
export type AppConfig = {
  port: number;
  databaseUrl: string;
  /** Adds `Secure` to the session cookie (HTTPS). */
  secureCookies: boolean;
  /** Trust X-Forwarded-For to find the client address (behind a reverse proxy). */
  trustProxy: boolean;
  logLevel: z.infer<typeof EnvSchema>['LOG_LEVEL'];
};

export const APP_CONFIG = Symbol('AppConfig');

/** Validates the environment and fails early, listing every missing or invalid variable. */
export function configFromEnv(env: NodeJS.ProcessEnv): AppConfig {
  const parsed = EnvSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `${issue.path.join('.')}: ${issue.message}`,
    );
    throw new Error(`Invalid environment:\n  ${problems.join('\n  ')}`);
  }

  return {
    port: parsed.data.API_PORT,
    databaseUrl: parsed.data.DATABASE_URL,
    secureCookies: parsed.data.SECURE_COOKIES,
    trustProxy: parsed.data.TRUST_PROXY,
    logLevel: parsed.data.LOG_LEVEL,
  };
}
