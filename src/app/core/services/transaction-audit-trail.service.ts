import { Injectable, signal } from '@angular/core';
import type { AuditEvent } from './transaction-api.service';

const MAX_EVENTS_PER_TRANSACTION = 20;

@Injectable({
  providedIn: 'root',
})
export class TransactionAuditTrailService {
  private readonly localEvents = signal<Map<string, AuditEvent[]>>(new Map());
  private idSeq = 0;

  readonly localEventsByTransaction = this.localEvents.asReadonly();

  appendEvent(transactionId: string, action: string, details?: string): void {
    const event: AuditEvent = {
      id: `audit-${transactionId}-${++this.idSeq}`,
      timestamp: new Date().toISOString(),
      actor: 'system',
      action,
      ...(details !== undefined && { details }),
    };
    this.localEvents.update((map) => {
      const next = new Map(map);
      const list = next.get(transactionId) ?? [];
      const merged = [...list, event].slice(-MAX_EVENTS_PER_TRANSACTION);
      next.set(transactionId, merged);
      return next;
    });
  }
}
