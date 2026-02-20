import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

const TTL_MS = 60_000;

type CacheEntry =
  | { at: number; type: 'success'; value: unknown }
  | { at: number; type: 'error'; value: unknown };

@Injectable({
  providedIn: 'root',
})
export class IdempotencyService {
  private readonly processed = new Map<string, CacheEntry>();

  /**
   * Run an action once per idempotency key. Repeat calls with the same key
   * within TTL return the cached result (success or error).
   * onInvoked is called only when the action is actually run (not when serving from cache).
   */
  withKey<T>(
    key: string,
    action: () => Observable<T>,
    options?: { onInvoked?: () => void },
  ): Observable<T> {
    const entry = this.processed.get(key);
    if (entry && Date.now() - entry.at < TTL_MS) {
      if (entry.type === 'success') return of(entry.value as T);
      return throwError(() => entry.value);
    }

    options?.onInvoked?.();
    return action().pipe(
      tap((result) => {
        this.processed.set(key, { at: Date.now(), type: 'success', value: result });
      }),
      catchError((err) => {
        this.processed.set(key, { at: Date.now(), type: 'error', value: err });
        return throwError(() => err);
      }),
    );
  }

  /** Generate a key for a retry action: retry-{transactionId} */
  retryKey(transactionId: string): string {
    return `retry-${transactionId}`;
  }

  /** Clear processed keys (e.g. for testing). */
  clear(): void {
    this.processed.clear();
  }
}
