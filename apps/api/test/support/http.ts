import 'reflect-metadata';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module.js';
import { CLOCK, type Clock } from '../../src/shared/domain/clock.js';
import type { AppConfig } from '../../src/shared/infra/config.js';
import { configureApp } from '../../src/shared/infra/http/configure-app.js';
import { PrismaService } from '../../src/shared/infra/prisma/prisma.service.js';
import { resetDatabase, testConfig } from './database.js';

export type TestApp = {
  app: NestExpressApplication;
  prisma: PrismaService;
  server: ReturnType<NestExpressApplication['getHttpServer']>;
  close: () => Promise<void>;
};

/** The whole API, as main.ts builds it, over the test database. */
export async function createTestApp(
  options: { clock?: Clock; config?: Partial<AppConfig> } = {},
): Promise<TestApp> {
  const config = testConfig(options.config);
  let builder = Test.createTestingModule({ imports: [AppModule.register(config)] });
  if (options.clock) builder = builder.overrideProvider(CLOCK).useValue(options.clock);
  const moduleRef = await builder.compile();

  const app = configureApp(moduleRef.createNestApplication<NestExpressApplication>(), config);
  await app.init();
  const prisma = app.get(PrismaService);
  await resetDatabase(prisma);

  return { app, prisma, server: app.getHttpServer(), close: () => app.close() };
}
