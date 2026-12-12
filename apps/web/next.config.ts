import { existsSync } from 'node:fs';
import type { NextConfig } from 'next';

// The repository's .env (API_URL, WEB_PORT…), shared with the API and the Makefile.
const rootEnv = new URL('../../.env', import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

// The NestJS API. The browser only talks to this app; /api/* is rewritten to the API, so the
// session cookie stays first-party and the API needs no CORS (ADR-007).
const apiUrl = process.env.API_URL ?? 'http://localhost:3333';

const nextConfig: NextConfig = {
  transpilePackages: ['@carlo/contracts', '@carlo/design-tokens'],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
