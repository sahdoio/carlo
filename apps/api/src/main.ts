import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { configFromEnv } from './shared/infra/config.js';
import { configureApp } from './shared/infra/http/configure-app.js';

// The only place that reads the environment. Locally it comes from the repository's .env.
const rootEnv = new URL('../../../.env', import.meta.url);
if (existsSync(rootEnv)) process.loadEnvFile(rootEnv);
const config = configFromEnv(process.env);

const app = await NestFactory.create<NestExpressApplication>(AppModule.register(config), {
  bufferLogs: true,
});
configureApp(app, config);
await app.listen(config.port);
