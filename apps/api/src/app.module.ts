import { type DynamicModule, Module } from '@nestjs/common';
import { IdentityModule } from './modules/identity/index.js';
import type { AppConfig } from './shared/infra/config.js';
import { SharedModule } from './shared/infra/http/shared.module.js';

/** Composition root: the shared kernel plus every module. New modules are added here. */
@Module({})
export class AppModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [SharedModule.register(config), IdentityModule],
    };
  }
}
