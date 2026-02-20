import { inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class ErrorNotificationService {
  private readonly errors = signal<HttpErrorResponse[]>([]);

  readonly latestError = this.errors.asReadonly();

  notify(error: HttpErrorResponse): void {
    this.errors.update((list) => [...list, error].slice(-10));
    console.error('HTTP Error:', error.message, error);
  }

  dismiss(): void {
    this.errors.set([]);
  }
}
