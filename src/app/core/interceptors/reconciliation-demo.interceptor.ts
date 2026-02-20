import { HttpErrorResponse } from '@angular/common/http';
import { type HttpInterceptorFn } from '@angular/common/http';
import { switchMap, throwError, timer } from 'rxjs';

/**
 * Simulates server failure for retry/submit: delays 3s then returns 503.
 * Match requests to .../api/transactions/.../retry
 */
export const reconciliationDemoInterceptor: HttpInterceptorFn = (req, next) => {
  const isRetry = req.url.includes('/api/transactions/') && req.url.includes('/retry');
  if (!isRetry) {
    return next(req);
  }

  return timer(3000).pipe(
    switchMap(() =>
      throwError(
        () =>
          new HttpErrorResponse({
            status: 503,
            statusText: 'Service Unavailable',
            error: { message: 'Simulated failure after 3s for reconciliation demo' },
          }),
      ),
    ),
  );
};
