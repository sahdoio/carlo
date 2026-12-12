import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { IS_PUBLIC } from '../../../../shared/infra/http/public.js';
import { UseCases } from '../../app/index.js';
import { UnauthenticatedError } from '../../domain/errors.js';
import type { User } from '../../domain/user.js';
import { sessionToken } from './session-transport.js';

export type AuthenticatedRequest = Request & { user?: User };

/**
 * Global guard: every route needs a valid session unless it is `@Public()`. The person goes to
 * `request.user`, read with `@CurrentUser()`.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(UseCases) private readonly useCases: UseCases,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = sessionToken(request);
    if (!token) throw new UnauthenticatedError();
    request.user = await this.useCases.currentUser.execute(token);

    return true;
  }
}
