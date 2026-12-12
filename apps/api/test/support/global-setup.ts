import { execFileSync } from 'node:child_process';
import { testDatabaseUrl } from './database.js';

/** Applies every migration to the test database once per run. */
export default function setup(): void {
  execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: testDatabaseUrl() },
    stdio: 'pipe',
  });
}
