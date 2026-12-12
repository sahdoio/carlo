import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import type { Request } from 'express';

/**
 * Write routes accept only `application/json`. A cross-site form cannot send that content type
 * without a CORS preflight, which the API never grants: this is the CSRF defence for the cookie
 * session. Apply with `@UseGuards(RequireJson)` on every write.
 */
@Injectable()
export class RequireJson implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const contentType = request.headers['content-type'] ?? '';
    if (!/^application\/json\b/i.test(contentType)) throw new UnsupportedMediaTypeException();

    return true;
  }
}
