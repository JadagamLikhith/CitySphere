import {
  CSP_NONCE,
  REQUEST_CONTEXT,
  ApplicationConfig,
  inject,
  mergeApplicationConfig,
} from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

interface SsrRequestContext {
  readonly cspNonce?: string;
}

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    {
      provide: CSP_NONCE,
      useFactory: () => {
        const context = inject(REQUEST_CONTEXT, { optional: true }) as SsrRequestContext | null;
        return context?.cspNonce ?? null;
      },
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
