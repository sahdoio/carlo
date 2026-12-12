import { type DynamicModule, Global, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { CLOCK } from '../../domain/clock.js';
import { SystemClock } from '../clock.js';
import { APP_CONFIG, type AppConfig } from '../config.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ErrorFilter } from './error.filter.js';
import { HealthController } from './health.controller.js';
import { RequireJson } from './require-json.guard.js';

/**
 * The shared kernel's providers, available to every module: configuration, the database client,
 * the clock, logging with a request id, rate limiting and the error format. Never uses a module.
 */
@Global()
@Module({})
export class SharedModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: SharedModule,
      imports: [
        LoggerModule.forRoot({
          pinoHttp: {
            level: config.logLevel,
            genReqId: (request, response) => {
              const incoming = request.headers['x-request-id'];
              const id =
                typeof incoming === 'string' && incoming.length <= 128 ? incoming : randomUUID();
              response.setHeader('x-request-id', id);
              return id;
            },
            // Never log credentials, session tokens or bodies.
            redact: [
              'req.headers.cookie',
              'req.headers.authorization',
              'res.headers["set-cookie"]',
            ],
          },
        }),
        // Generous default; sensitive routes set their own limit with @Throttle. In memory for
        // now: one API instance. Redis storage when the API scales out.
        ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 600 }]),
      ],
      controllers: [HealthController],
      providers: [
        { provide: APP_CONFIG, useValue: config },
        { provide: CLOCK, useClass: SystemClock },
        { provide: APP_FILTER, useClass: ErrorFilter },
        PrismaService,
        RequireJson,
      ],
      exports: [APP_CONFIG, CLOCK, PrismaService, RequireJson],
    };
  }
}
