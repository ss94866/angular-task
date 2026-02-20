import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ZardBadgeComponent } from '@/components/badge/badge.component';
import { ZardButtonComponent } from '@/components/button/button.component';
import { StatusBadgePipe } from '../../../shared/pipes/status-badge.pipe';
import type { AuditEvent } from '../../../core/services/transaction-api.service';
import { type Transaction } from '../../../core/services/transaction.store';
import { ReconciliationService } from '../../../core/services/reconciliation.service';
import { TransactionAuditTrailService } from '../../../core/services/transaction-audit-trail.service';
import { Z_SHEET_DATA } from '@/components/sheet/sheet.service';

export interface DetailDrawerData {
  transaction: Transaction;
  auditEvents: AuditEvent[];
}

@Component({
  selector: 'app-detail-drawer-content',
  imports: [ZardBadgeComponent, ZardButtonComponent, StatusBadgePipe, DatePipe, DecimalPipe],
template: `
    @if (data()) {
      @let txn = data()!.transaction;
      @let events = auditEvents();
      <div class="flex flex-col gap-6 px-6 pt-4 pb-6">
        <section class="rounded-xl bg-muted/40 p-4">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Transaction Details
          </h3>
          <dl class="grid gap-3 text-sm">
            <div class="flex justify-between items-baseline gap-2">
              <dt class="text-muted-foreground shrink-0">ID</dt>
              <dd class="font-medium text-foreground text-right truncate">{{ txn.id }}</dd>
            </div>
            <div class="flex justify-between items-baseline gap-2">
              <dt class="text-muted-foreground shrink-0">Type</dt>
              <dd class="font-medium text-foreground">{{ txn.type }}</dd>
            </div>
            <div class="flex justify-between items-baseline gap-2">
              <dt class="text-muted-foreground shrink-0">Amount</dt>
              <dd class="font-semibold text-[var(--color-fiserv-orange)] tabular-nums">
                \${{ txn.amount | number : '1.2-2' }}
              </dd>
            </div>
            <div class="flex justify-between items-center gap-2">
              <dt class="text-muted-foreground shrink-0">Status</dt>
              <dd>
                <z-badge [zType]="(txn.status | statusBadge).zType">
                  {{ (txn.status | statusBadge).label }}
                </z-badge>
              </dd>
            </div>
            <div class="flex justify-between items-baseline gap-2">
              <dt class="text-muted-foreground shrink-0">Date</dt>
              <dd class="text-muted-foreground">{{ txn.date | date : 'medium' }}</dd>
            </div>
          </dl>
          @if (canRetry(txn.status)) {
            <div class="mt-4 pt-4 border-t border-border">
              <button
                type="button"
                z-button
                zType="outline"
                class="w-full border-[var(--color-fiserv-orange)] text-[var(--color-fiserv-orange)] hover:bg-[var(--color-fiserv-orange)]/10"
                (click)="reconciliation.retryTransaction(txn.id)"
              >
                Retry (simulated 3s failure then rollback)
              </button>
            </div>
          }
        </section>

        <section>
          <h3 class="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Audit Trail
          </h3>
          <div class="relative pl-4 border-l-2 border-[var(--color-fiserv-orange)]/30 space-y-0">
            @for (event of events; track event.id) {
              <div class="relative pb-5 last:pb-0">
                <div
                  class="absolute left-0 top-1.5 -translate-x-[9px] w-3 h-3 rounded-full bg-[var(--color-fiserv-orange)] border-2 border-white shadow-sm"
                  aria-hidden="true"
                ></div>
                <div class="pl-2">
                  <p class="text-sm font-medium text-foreground">{{ event.action }}</p>
                  <p class="text-xs text-muted-foreground mt-0.5">
                    {{ event.actor }} · {{ event.timestamp | date : 'short' }}
                  </p>
                  @if (event.details) {
                    <p class="text-xs text-muted-foreground mt-1.5 pl-2 border-l-2 border-muted">
                      {{ event.details }}
                    </p>
                  }
                </div>
              </div>
            }
          </div>
        </section>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailDrawerContentComponent {
  protected readonly data = signal<DetailDrawerData | null>(
    inject(Z_SHEET_DATA, { optional: true }) ?? null,
  );
  readonly reconciliation = inject(ReconciliationService);
  private readonly trail = inject(TransactionAuditTrailService);

  protected readonly auditEvents = computed(() => {
    const d = this.data();
    if (!d) return [];
    const api = d.auditEvents ?? [];
    const local = this.trail.localEventsByTransaction().get(d.transaction.id) ?? [];
    return [...api, ...local].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  });

  canRetry(status: string): boolean {
    return status === 'failed' || status === 'pending';
  }
}
