import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import {
  type AuthResponse,
  SignInRequestSchema,
  SignUpRequestSchema,
  type User as UserBody,
  type UserEnvelope,
} from '@carlo/contracts';
import type { Request, Response } from 'express';
import { APP_CONFIG, type AppConfig } from '../../../../shared/infra/config.js';
import { Public } from '../../../../shared/infra/http/public.js';
import { RequireJson } from '../../../../shared/infra/http/require-json.guard.js';
import { ZodBody } from '../../../../shared/infra/http/zod-body.pipe.js';
import { UseCases } from '../../app/index.js';
import type { User } from '../../domain/user.js';
import { CurrentUser } from './current-user.decorator.js';
import {
  clearSessionCookie,
  sessionToken,
  setSessionCookie,
  wantsBearer,
} from './session-transport.js';

const TEN_MINUTES = 10 * 60_000;
const ONE_MINUTE = 60_000;

/**
 * `POST /api/users` (sign up), `POST|GET|DELETE /api/session` (sign in, who am I, sign out).
 * Handlers only translate HTTP to use cases; errors become responses in the shared filter.
 */
@Controller()
export class IdentityController {
  constructor(
    @Inject(UseCases) private readonly useCases: UseCases,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Public()
  @Post('users')
  @HttpCode(201)
  @UseGuards(RequireJson, ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: TEN_MINUTES } })
  async signUp(
    @Body(new ZodBody(SignUpRequestSchema)) body: ReturnType<typeof SignUpRequestSchema.parse>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponse> {
    const user = await this.useCases.registerUser.execute(body);

    return this.signedIn(user, request, response);
  }

  @Public()
  @Post('session')
  @HttpCode(200)
  @UseGuards(RequireJson, ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: ONE_MINUTE } })
  async signIn(
    @Body(new ZodBody(SignInRequestSchema)) body: ReturnType<typeof SignInRequestSchema.parse>,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponse> {
    const user = await this.useCases.logIn.execute(body);

    // A new session on every sign-in: whatever session this client had ends here.
    const previous = sessionToken(request);
    if (previous) await this.useCases.endSession.execute(previous);

    return this.signedIn(user, request, response);
  }

  @Get('session')
  show(@CurrentUser() user: User): UserEnvelope {
    return { user: toBody(user) };
  }

  /** Always 204, with or without a session: signing out twice is not an error. */
  @Public()
  @Delete('session')
  @HttpCode(204)
  @UseGuards(RequireJson)
  async signOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = sessionToken(request);
    if (token) await this.useCases.endSession.execute(token);
    clearSessionCookie(response, this.config.secureCookies);
  }

  private async signedIn(user: User, request: Request, response: Response): Promise<AuthResponse> {
    const { token, session } = await this.useCases.startSession.execute(user.id);
    if (wantsBearer(request)) {
      return { user: toBody(user), session: { token, expiresAt: session.expiresAt.toISOString() } };
    }

    setSessionCookie(response, token, this.config.secureCookies);
    return { user: toBody(user) };
  }
}

function toBody(user: User): UserBody {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}
