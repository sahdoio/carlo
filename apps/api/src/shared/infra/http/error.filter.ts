import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { ApiError } from '@carlo/contracts';
import type { Response } from 'express';
import { DomainError, type DomainErrorKind } from '../../domain/errors.js';
import { ValidationError } from '../../domain/validation.js';
import { translate } from '../i18n/pt-BR.js';

const statusByKind: Record<DomainErrorKind, number> = {
  invalid: HttpStatus.UNPROCESSABLE_ENTITY,
  conflict: HttpStatus.CONFLICT,
  unauthenticated: HttpStatus.UNAUTHORIZED,
  forbidden: HttpStatus.FORBIDDEN,
  not_found: HttpStatus.NOT_FOUND,
};

const codeByStatus: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'http.bad_request',
  [HttpStatus.NOT_FOUND]: 'http.not_found',
  [HttpStatus.UNSUPPORTED_MEDIA_TYPE]: 'http.unsupported_media_type',
  [HttpStatus.TOO_MANY_REQUESTS]: 'http.too_many_requests',
};

/**
 * Turns every failure into `{ error: { code, message, fields? } }` (contract `ApiError`).
 * Domain errors map by kind; unexpected errors are logged here and answered with a generic 500
 * that exposes nothing.
 */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('ErrorFilter');

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const [status, body] = this.toResponse(exception);
    response.status(status).json(body);
  }

  private toResponse(exception: unknown): [number, ApiError] {
    if (exception instanceof DomainError) {
      const body: ApiError = {
        error: { code: exception.code, message: translate(exception.code) },
      };
      if (exception instanceof ValidationError) {
        body.error.fields = Object.fromEntries(
          Object.entries(exception.fields).map(([field, keys]) => [field, keys.map(translate)]),
        );
      }
      return [statusByKind[exception.kind], body];
    }

    const status = this.statusOf(exception);
    const code = codeByStatus[status];
    if (code) return [status, { error: { code, message: translate(code) } }];

    this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    const internal = 'http.internal_error';
    return [
      HttpStatus.INTERNAL_SERVER_ERROR,
      { error: { code: internal, message: translate(internal) } },
    ];
  }

  // Nest's HttpException, or body-parser's errors (invalid JSON is a 400 with `status`).
  private statusOf(exception: unknown): number {
    if (exception instanceof HttpException) return exception.getStatus();
    if (typeof exception === 'object' && exception !== null && 'status' in exception) {
      const status = (exception as { status: unknown }).status;
      if (typeof status === 'number' && status >= 400 && status < 500) return status;
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
