import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { User } from '../../domain/user.js';
import type { AuthenticatedRequest } from './session.guard.js';

/**
 * The signed-in person of a guarded route. Use cases receive `user.id` as the owner of every
 * record they read or write.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): User => {
    const user = context.switchToHttp().getRequest<AuthenticatedRequest>().user;
    if (!user) throw new Error('@CurrentUser() on a route without a session (is it @Public()?)');

    return user;
  },
);
