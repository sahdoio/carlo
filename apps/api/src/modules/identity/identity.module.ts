import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import type { Clock } from '../../shared/domain/clock.js';
import { CLOCK } from '../../shared/domain/clock.js';
import { PrismaService } from '../../shared/infra/prisma/prisma.service.js';
import { type Deps, UseCases } from './app/index.js';
import { Argon2Hasher } from './infra/argon2-hasher.js';
import { IdentityController } from './infra/http/identity.controller.js';
import { SessionGuard } from './infra/http/session.guard.js';
import { PrismaSessions } from './infra/prisma-sessions.js';
import { PrismaUsers } from './infra/prisma-users.js';
import { RandomTokens } from './infra/random-tokens.js';

/** The production adapters behind every port. Tests use it and swap a port (the clock). */
export function identityDeps(prisma: PrismaService, clock: Clock): Deps {
  return {
    users: new PrismaUsers(prisma),
    sessions: new PrismaSessions(prisma),
    hasher: new Argon2Hasher(),
    tokens: new RandomTokens(),
    clock,
  };
}

/**
 * Identity: accounts, sign-in and sessions. Facade and composition root: it wires adapters to
 * ports and use cases, mounts the routes and the global session guard, and exports `UseCases`
 * for other modules' handlers.
 */
@Module({
  controllers: [IdentityController],
  providers: [
    {
      provide: UseCases,
      inject: [PrismaService, CLOCK],
      useFactory: (prisma: PrismaService, clock: Clock) =>
        new UseCases(identityDeps(prisma, clock)),
    },
    { provide: APP_GUARD, useClass: SessionGuard },
  ],
  exports: [UseCases],
})
export class IdentityModule {}
