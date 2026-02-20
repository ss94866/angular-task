import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import {
  ZardTableImports,
} from '@/components/table/table.imports';
import { ZardBadgeComponent } from '@/components/badge/badge.component';
import { ZardButtonComponent } from '@/components/button/button.component';
import { ZardPaginationComponent } from '@/components/pagination';
import { StatusBadgePipe } from '../../../shared/pipes/status-badge.pipe';
import { TransactionStore, type Transaction, type SortField } from '../../../core/services/transaction.store';
import { ReconciliationEventBus } from '../../../core/event-bus/reconciliation-event-bus.service';
import { ReconciliationService } from '../../../core/services/reconciliation.service';

@Component({
  selector: 'app-transaction-table',
  imports: [
    ...ZardTableImports,
    ZardBadgeComponent,
    ZardButtonComponent,
    ZardPaginationComponent,
    StatusBadgePipe,
    DatePipe,
    DecimalPipe,
  ],
  template: `
    <div class="space-y-4">
      <div class="rounded-xl border border-border bg-white shadow-sm overflow-hidden overflow-x-auto -mx-px">
        <table z-table zType="striped" zSize="compact" class="min-w-[640px] w-full table-auto text-sm">
          <thead z-table-header class="bg-[#f8fafc]">
            <tr z-table-row>
              <th z-table-head class="whitespace-nowrap px-3 sm:px-4 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                <button
                  type="button"
                  z-button
                  zType="ghost"
                  zSize="sm"
                  class="-ml-2"
                  (click)="onSort('id')"
                >
                  ID
                </button>
              </th>
              <th z-table-head class="whitespace-nowrap px-3 sm:px-4 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                <button type="button" z-button zType="ghost" zSize="sm" class="-ml-2" (click)="onSort('type')">
                  Type
                </button>
              </th>
              <th z-table-head class="whitespace-nowrap px-3 sm:px-4 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                <button type="button" z-button zType="ghost" zSize="sm" class="-ml-2" (click)="onSort('amount')">
                  Amount
                </button>
              </th>
              <th z-table-head class="whitespace-nowrap px-3 sm:px-4 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                <button type="button" z-button zType="ghost" zSize="sm" class="-ml-2" (click)="onSort('status')">
                  Status
                </button>
              </th>
              <th z-table-head class="whitespace-nowrap px-3 sm:px-4 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                <button type="button" z-button zType="ghost" zSize="sm" class="-ml-2" (click)="onSort('date')">
                  Date
                </button>
              </th>
              <th z-table-head class="whitespace-nowrap px-3 sm:px-4 py-3 text-left text-xs font-semibold text-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody z-table-body>
            @for (txn of store.paginatedTransactions(); track txn.id) {
              <tr z-table-row class="hover:bg-muted/40 transition-colors">
                <td z-table-cell class="px-3 sm:px-4 py-3 font-medium text-foreground">{{ txn.id }}</td>
                <td z-table-cell class="px-3 sm:px-4 py-3">{{ txn.type }}</td>
                <td z-table-cell class="px-3 sm:px-4 py-3 tabular-nums">\${{ txn.amount | number : '1.2-2' }}</td>
                <td z-table-cell class="px-3 sm:px-4 py-3">
                  <z-badge [zType]="(txn.status | statusBadge).zType">
                    {{ (txn.status | statusBadge).label }}
                  </z-badge>
                </td>
                <td z-table-cell class="px-3 sm:px-4 py-3 text-muted-foreground">{{ txn.date | date : 'short' }}</td>
                <td z-table-cell class="px-3 sm:px-4 py-3">
                  <div class="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    z-button
                    zType="outline"
                    zSize="sm"
                    class="border-[var(--color-fiserv-orange)] text-[var(--color-fiserv-orange)] hover:bg-[var(--color-fiserv-orange)]/10 text-xs font-medium"
                    (click)="onViewTransaction(txn)"
                  >
                    View
                  </button>
                  @if (canRetry(txn.status)) {
                    <button
                      type="button"
                      z-button
                      zType="outline"
                      zSize="sm"
                      class="text-xs"
                      (click)="reconciliation.retryTransaction(txn.id)"
                    >
                      Retry
                    </button>
                  }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
      <div class="flex justify-center pt-4 pb-2">
        <z-pagination
          [zTotal]="store.totalPages()"
          [zPageIndex]="store.currentPage()"
          (zPageIndexChange)="store.setPage($event)"
        />
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionTableComponent {
  readonly store = inject(TransactionStore);
  readonly eventBus = inject(ReconciliationEventBus);
  readonly reconciliation = inject(ReconciliationService);
  readonly viewTransaction = output<Transaction>();

  onSort(field: SortField): void {
    this.store.setSort(field);
  }

  onViewTransaction(txn: Transaction): void {
    this.eventBus.transactionSelected(txn);
    this.viewTransaction.emit(txn);
  }

  canRetry(status: string): boolean {
    return status === 'failed' || status === 'pending';
  }
}
