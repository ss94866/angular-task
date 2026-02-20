import { inject } from '@angular/core';
import { type HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ErrorNotificationService } from '../services/error-notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorService = inject(ErrorNotificationService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      errorService.notify(err);
      return throwError(() => err);
    }),
  );
};
