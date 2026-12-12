// The identity module's public face. Other modules import from here, `domain` or `app`, never
// from `infra`.
export { IdentityModule, identityDeps } from './identity.module.js';
export { CurrentUser } from './infra/http/current-user.decorator.js';
export type { User } from './domain/user.js';
