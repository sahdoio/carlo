import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC = 'carlo:isPublic';

/**
 * Every route requires a session (the identity module's global guard) unless marked public:
 * health, sign-up, sign-in, sign-out.
 */
export const Public = (): MethodDecorator & ClassDecorator => SetMetadata(IS_PUBLIC, true);
