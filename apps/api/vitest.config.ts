import { existsSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// Tests run against a real PostgreSQL (TEST_DATABASE_URL), from the repository's .env locally
// and from the CI service in GitHub Actions.
const rootEnv = new URL('../../.env', import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    globalSetup: ['test/support/global-setup.ts'],
    // One database: files run one after another, each test starts from empty tables.
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
