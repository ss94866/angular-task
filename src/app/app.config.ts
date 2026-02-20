import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { auditLatencyInterceptor } from './core/interceptors/audit-latency.interceptor';
import { reconciliationDemoInterceptor } from './core/interceptors/reconciliation-demo.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        authInterceptor,
        auditLatencyInterceptor,
        reconciliationDemoInterceptor,
        errorInterceptor,
      ]),
    ),
  ],
};
