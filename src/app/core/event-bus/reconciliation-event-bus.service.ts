import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import type { Transaction } from '../services/transaction.store';

export type ReconciliationEvent =
  | { type: 'transactionSelected'; transaction: Transaction }
  | { type: 'filterChanged'; filter: { type?: string; status?: string } }
  | { type: 'streamStarted' }
  | { type: 'streamStopped' }
  | { type: 'summaryCardClicked'; cardType: 'ACH' | 'Card' | 'Wire' };

@Injectable({
  providedIn: 'root',
})
export class ReconciliationEventBus {
  private readonly event$ = new Subject<ReconciliationEvent>();

  /** All events; subscribe for MFE-style cross-module communication. */
  readonly events = this.event$.asObservable();

  emit(event: ReconciliationEvent): void {
    this.event$.next(event);
  }

  transactionSelected(transaction: Transaction): void {
    this.emit({ type: 'transactionSelected', transaction });
  }

  filterChanged(filter: { type?: string; status?: string }): void {
    this.emit({ type: 'filterChanged', filter });
  }

  streamStarted(): void {
    this.emit({ type: 'streamStarted' });
  }

  streamStopped(): void {
    this.emit({ type: 'streamStopped' });
  }

  summaryCardClicked(cardType: 'ACH' | 'Card' | 'Wire'): void {
    this.emit({ type: 'summaryCardClicked', cardType });
  }
}
