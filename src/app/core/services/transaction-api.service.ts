import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, of } from 'rxjs';
import type { Transaction } from './transaction.store';

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details?: string;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'TXN-001', type: 'ACH', amount: 1250.5, status: 'completed', date: '2025-02-18T09:00:00Z' },
  { id: 'TXN-002', type: 'Card', amount: 89.99, status: 'completed', date: '2025-02-18T08:45:00Z' },
  { id: 'TXN-003', type: 'Wire', amount: 50000, status: 'processing', date: '2025-02-18T08:30:00Z' },
  { id: 'TXN-004', type: 'ACH', amount: 320.75, status: 'failed', date: '2025-02-18T08:15:00Z' },
  { id: 'TXN-005', type: 'Card', amount: 1500, status: 'pending', date: '2025-02-18T08:00:00Z' },
  { id: 'TXN-006', type: 'Wire', amount: 150000, status: 'completed', date: '2025-02-18T07:45:00Z' },
  { id: 'TXN-007', type: 'ACH', amount: 780.25, status: 'completed', date: '2025-02-18T07:30:00Z' },
  { id: 'TXN-008', type: 'Card', amount: 45.5, status: 'completed', date: '2025-02-18T07:15:00Z' },
  { id: 'TXN-009', type: 'Wire', amount: 25000, status: 'pending', date: '2025-02-18T07:00:00Z' },
  { id: 'TXN-010', type: 'ACH', amount: 125.0, status: 'processing', date: '2025-02-18T06:45:00Z' },
  { id: 'TXN-011', type: 'Card', amount: 299.99, status: 'completed', date: '2025-02-18T06:30:00Z' },
  { id: 'TXN-012', type: 'Wire', amount: 75000, status: 'completed', date: '2025-02-18T06:15:00Z' },
];

const MOCK_AUDIT: Record<string, AuditEvent[]> = {
  'TXN-001': [
    { id: 'A1', timestamp: '2025-02-18T09:00:00Z', actor: 'system', action: 'Transaction created' },
    { id: 'A2', timestamp: '2025-02-18T09:01:00Z', actor: 'ops@bank.com', action: 'Verified', details: 'ACH cleared' },
    { id: 'A3', timestamp: '2025-02-18T09:02:00Z', actor: 'system', action: 'Status updated', details: 'completed' },
  ],
  'TXN-002': [
    { id: 'A4', timestamp: '2025-02-18T08:45:00Z', actor: 'system', action: 'Transaction created' },
    { id: 'A5', timestamp: '2025-02-18T08:46:00Z', actor: 'system', action: 'Card authorization approved' },
    { id: 'A6', timestamp: '2025-02-18T08:47:00Z', actor: 'system', action: 'Status updated', details: 'completed' },
  ],
};

@Injectable({
  providedIn: 'root',
})
export class TransactionApiService {
  private readonly http = inject(HttpClient);

  getTransactions() {
    return of(MOCK_TRANSACTIONS).pipe(delay(300));
  }

  getTransactionById(id: string) {
    const txn = MOCK_TRANSACTIONS.find((t) => t.id === id);
    return of(txn ?? null).pipe(delay(150));
  }

  getAuditTrail(transactionId: string) {
    const events =
      MOCK_AUDIT[transactionId] ??
      [
        { id: 'A0', timestamp: new Date().toISOString(), actor: 'system', action: 'Transaction created' },
      ];
    return of(events).pipe(delay(150));
  }

  /**
   * Retry a transaction. Goes through HTTP so the reconciliation demo interceptor
   * can delay 3s and return 503 (triggering rollback).
   */
  retryTransaction(id: string) {
    return this.http.post<Transaction>(`/api/transactions/${id}/retry`, {});
  }
}
