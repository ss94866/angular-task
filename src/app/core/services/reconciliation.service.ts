import { inject, Injectable } from '@angular/core';
import { TransactionApiService } from './transaction-api.service';
import { TransactionStore } from './transaction.store';
import { IdempotencyService } from './idempotency.service';
import { AuditLogService } from './audit-log.service';
import { TransactionAuditTrailService } from './transaction-audit-trail.service';

@Injectable({
  providedIn: 'root',
})
export class ReconciliationService {
  private readonly api = inject(TransactionApiService);
  private readonly store = inject(TransactionStore);
  private readonly idempotency = inject(IdempotencyService);
  private readonly audit = inject(AuditLogService);
  private readonly trail = inject(TransactionAuditTrailService);

  /**
   * Retry a transaction: optimistic update, then API call (interceptor fails after 3s), then rollback on error.
   * Idempotent: double-submit is ignored.
   */
  retryTransaction(transactionId: string): void {
    const key = this.idempotency.retryKey(transactionId);
    this.idempotency
      .withKey(key, () => this.api.retryTransaction(transactionId), {
        onInvoked: () => {
          this.store.setOptimisticPending(transactionId);
          this.audit.logRetry(`Retry requested for ${transactionId}`);
          this.trail.appendEvent(transactionId, 'Retry requested');
        },
      })
      .subscribe({
        next: () => {
          this.audit.logRetry(`Retry succeeded for ${transactionId}`);
          this.trail.appendEvent(transactionId, 'Retry succeeded');
        },
        error: () => {
          this.audit.logRetry(`Retry failed for ${transactionId}`, 'rolling back');
          this.trail.appendEvent(transactionId, 'Retry failed', 'rolling back');
          this.store.rollbackTransaction(transactionId);
          this.trail.appendEvent(transactionId, 'Transaction rolled back');
        },
      });
  }
}
