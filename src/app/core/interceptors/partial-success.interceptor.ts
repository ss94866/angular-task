import { type HttpInterceptorFn } from '@angular/common/http';
import { map } from 'rxjs';

export interface PartialSuccessResult<T> {
  data: T;
  partialSuccess: boolean;
  failedIds?: string[];
}

const isPartialSuccessResponse = (body: unknown): body is PartialSuccessResult<unknown> =>
  typeof body === 'object' &&
  body !== null &&
  'partialSuccess' in body &&
  (body as { partialSuccess: unknown }).partialSuccess === true;

export const partialSuccessInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    map((event) => {
      if (event.type !== 4 || !event.body) return event;
      if (isPartialSuccessResponse(event.body)) {
        return event;
      }
      return event;
    }),
  );
};
