import type { AppConfig } from '../../src/shared/infra/config.js';
import type { PrismaService } from '../../src/shared/infra/prisma/prisma.service.js';

export function testDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('TEST_DATABASE_URL is not set: run `make env` or export it');
  return url;
}

export function testConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    port: 0,
    databaseUrl: testDatabaseUrl(),
    secureCookies: false,
    trustProxy: false,
    logLevel: 'silent',
    ...overrides,
  };
}

/** Empties every table, so each test starts from a clean database. */
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE sessions, users CASCADE');
}
