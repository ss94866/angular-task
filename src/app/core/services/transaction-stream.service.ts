import { Injectable } from '@angular/core';
import { bufferTime, filter, interval, map, Observable, share, Subject } from 'rxjs';
import type { Transaction, TransactionType, TransactionStatus } from './transaction.store';

const TYPES: TransactionType[] = ['ACH', 'Card', 'Wire'];
const STATUSES: TransactionStatus[] = ['pending', 'completed', 'failed', 'processing'];

function randomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateId(seq: number): string {
  return `TXN-STREAM-${String(seq).padStart(6, '0')}`;
}

@Injectable({
  providedIn: 'root',
})
export class TransactionStreamService {
  private seq = 0;
  private readonly stop$ = new Subject<void>();

  /**
   * Emits batched transactions every batchWindowMs (default 100ms => ~5 items per batch at 50/s).
   * Use this to reduce store write frequency while sustaining 50+ txn/s.
   */
  getBatchedStream(batchWindowMs: number = 100): Observable<Transaction[]> {
    return interval(20).pipe(
      map(() => this.emitOne()),
      bufferTime(batchWindowMs),
      filter((batch) => batch.length > 0),
      share(),
    );
  }

  /**
   * One transaction every 20ms (50/s). Consumer can batch in store.
   */
  getTransactionStream(): Observable<Transaction> {
    return interval(20).pipe(
      map(() => this.emitOne()),
      share(),
    );
  }

  stop(): void {
    this.stop$.next();
  }

  private emitOne(): Transaction {
    this.seq += 1;
    const amount = Math.round((Math.random() * 100000 + 10) * 100) / 100;
    return {
      id: generateId(this.seq),
      type: randomElement(TYPES),
      amount,
      status: randomElement(STATUSES),
      date: new Date().toISOString(),
    };
  }
}
