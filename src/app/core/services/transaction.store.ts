import { computed, inject, Injectable, signal } from '@angular/core';
import { TransactionApiService } from './transaction-api.service';
import { AuditLogService } from './audit-log.service';

export type TransactionType = 'ACH' | 'Card' | 'Wire';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'processing';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  date: string;
  description?: string;
}

export type SortField = 'id' | 'type' | 'amount' | 'status' | 'date';
export type SortOrder = 'asc' | 'desc';

const PAGE_SIZE = 10;
const MAX_TRANSACTIONS = 1000;

@Injectable({
  providedIn: 'root',
})
export class TransactionStore {
  private readonly api = inject(TransactionApiService);
  private readonly audit = inject(AuditLogService);

  private readonly transactions = signal<Transaction[]>([]);
  private readonly loading = signal(false);
  private readonly pageIndex = signal(1);
  private readonly sortField = signal<SortField>('date');
  private readonly sortOrder = signal<SortOrder>('desc');
  private readonly streamRunningState = signal(false);
  private readonly optimisticSnapshots = new Map<string, Transaction>();

  readonly transactionsData = this.transactions.asReadonly();
  readonly isLoading = this.loading.asReadonly();
  readonly currentPage = this.pageIndex.asReadonly();
  readonly currentSortField = this.sortField.asReadonly();
  readonly currentSortOrder = this.sortOrder.asReadonly();
  readonly streamRunning = this.streamRunningState.asReadonly();

  readonly achCount = computed(() =>
    this.transactions().filter((t) => t.type === 'ACH').length,
  );
  readonly cardCount = computed(() =>
    this.transactions().filter((t) => t.type === 'Card').length,
  );
  readonly wireCount = computed(() =>
    this.transactions().filter((t) => t.type === 'Wire').length,
  );

  readonly sortedTransactions = computed(() => {
    const list = [...this.transactions()];
    const field = this.sortField();
    const order = this.sortOrder();
    list.sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      let cmp = 0;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        cmp = aVal.localeCompare(bVal);
      } else if (typeof aVal === 'number' && typeof bVal === 'number') {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }
      return order === 'asc' ? cmp : -cmp;
    });
    return list;
  });

  readonly paginatedTransactions = computed(() => {
    const list = this.sortedTransactions();
    const page = this.pageIndex();
    const start = (page - 1) * PAGE_SIZE;
    return list.slice(start, start + PAGE_SIZE);
  });

  readonly totalPages = computed(() =>
    Math.ceil(this.transactions().length / PAGE_SIZE) || 1,
  );

  loadTransactions(): void {
    this.loading.set(true);
    this.api.getTransactions().subscribe({
      next: (data) => {
        this.transactions.set(data);
        this.loading.set(false);
        this.audit.logState('Transactions loaded', `${data.length} items`);
      },
      error: () => this.loading.set(false),
    });
  }

  setPage(page: number): void {
    const total = Math.ceil(this.transactions().length / PAGE_SIZE) || 1;
    this.pageIndex.set(Math.max(1, Math.min(page, total)));
  }

  setStreamRunning(running: boolean): void {
    this.streamRunningState.set(running);
  }

  setSort(field: SortField, order?: SortOrder): void {
    if (order !== undefined) {
      this.sortOrder.set(order);
    } else {
      const current = this.sortField();
      this.sortOrder.set(
        current === field && this.sortOrder() === 'asc' ? 'desc' : 'asc',
      );
    }
    this.sortField.set(field);
  }

  updateTransaction(id: string, updates: Partial<Transaction>): void {
    this.transactions.update((list) =>
      list.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    );
    this.audit.logState('Transaction updated', `${id}: ${JSON.stringify(updates)}`);
  }

  /**
   * Append transactions from the stream. Keeps the last MAX_TRANSACTIONS.
   * Deduplicates by id (newer wins).
   */
  appendFromStream(batch: Transaction[]): void {
    if (batch.length === 0) return;
    this.transactions.update((list) => {
      const byId = new Map(list.map((t) => [t.id, t]));
      for (const t of batch) {
        byId.set(t.id, t);
      }
      const merged = Array.from(byId.values());
      merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      return merged.slice(0, MAX_TRANSACTIONS);
    });
    this.audit.logState('Stream batch appended', `${batch.length} txns`);
  }

  addTransaction(txn: Transaction): void {
    this.transactions.update((list) => {
      const byId = new Map(list.map((t) => [t.id, t]));
      byId.set(txn.id, txn);
      const merged = Array.from(byId.values())
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, MAX_TRANSACTIONS);
      return merged;
    });
  }

  /**
   * Optimistic update: set transaction to pending and store previous state for rollback.
   */
  setOptimisticPending(id: string): void {
    const list = this.transactions();
    const txn = list.find((t) => t.id === id);
    if (!txn) return;
    this.optimisticSnapshots.set(id, { ...txn });
    this.transactions.update((l) =>
      l.map((t) => (t.id === id ? { ...t, status: 'pending' as const } : t)),
    );
    this.audit.logState('Optimistic pending', id);
  }

  /**
   * Roll back transaction to previous state after server failure.
   */
  rollbackTransaction(id: string): void {
    const snapshot = this.optimisticSnapshots.get(id);
    this.optimisticSnapshots.delete(id);
    if (snapshot) {
      this.transactions.update((list) =>
        list.map((t) => (t.id === id ? { ...snapshot } : t)),
      );
      this.audit.logState('Rollback', id);
    }
  }
}
