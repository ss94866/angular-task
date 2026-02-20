import { inject } from '@angular/core';
import { type HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { AuditLogService } from '../services/audit-log.service';

export const auditLatencyInterceptor: HttpInterceptorFn = (req, next) => {
  const audit = inject(AuditLogService);
  const start = performance.now();

  return next(req).pipe(
    tap({
      next: () => {
        const latencyMs = Math.round(performance.now() - start);
        audit.logApi(`${req.method} ${req.url}`, latencyMs);
      },
      error: () => {
        const latencyMs = Math.round(performance.now() - start);
        audit.logApi(`${req.method} ${req.url} (failed)`, latencyMs, 'error');
      },
    }),
  );
};
