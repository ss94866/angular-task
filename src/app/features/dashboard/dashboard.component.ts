import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { SummaryPanelComponent } from './summary-panel/summary-panel.component';
import { TransactionTableComponent } from './transaction-table/transaction-table.component';
import { DetailDrawerService } from './detail-drawer/detail-drawer.service';
import { DeveloperAuditSidebarComponent } from './developer-audit-sidebar/developer-audit-sidebar.component';
import { AuthService } from '../../core/auth/auth.service';
import { TransactionStore, type Transaction } from '../../core/services/transaction.store';
import { TransactionStreamService } from '../../core/services/transaction-stream.service';
import { ReconciliationEventBus } from '../../core/event-bus/reconciliation-event-bus.service';
import { ZardButtonComponent } from '@/components/button/button.component';

@Component({
  selector: 'app-dashboard',
  imports: [
    SummaryPanelComponent,
    TransactionTableComponent,
    ZardButtonComponent,
    DeveloperAuditSidebarComponent,
  ],
  template: `
    <div class="min-h-screen bg-background flex">
      <div class="flex-1 min-w-0 flex flex-col">
      <header class="sticky top-0 z-10 border-b border-border bg-white/95 backdrop-blur-sm shadow-sm">
        <div class="container-dashboard">
          <div class="flex flex-wrap items-center justify-between gap-3 min-h-14 sm:min-h-16 py-3 sm:py-0">
            <div class="flex items-center gap-2 sm:gap-3 min-w-0">
              <div
                class="hidden sm:block w-1 h-7 rounded-full bg-[var(--color-fiserv-orange)] shrink-0"
                aria-hidden="true"
              ></div>
              <h1 class="text-base sm:text-lg font-semibold tracking-tight text-[#2d3748] truncate">
                Fiserv Operations Dashboard
              </h1>
            </div>
            <div class="flex items-center gap-2 sm:gap-3 shrink-0">
              @if (streamRunning()) {
                <span class="text-xs font-medium text-emerald-600 px-2 py-1 rounded bg-emerald-50">
                  Stream 50/s
                </span>
                <button
                  type="button"
                  z-button
                  zType="outline"
                  zSize="sm"
                  class="text-xs"
                  (click)="stopStream()"
                >
                  Stop stream
                </button>
              } @else {
                <button
                  type="button"
                  z-button
                  zType="outline"
                  zSize="sm"
                  class="text-xs"
                  (click)="startStream()"
                >
                  Start stream
                </button>
              }
              <span
                class="text-xs sm:text-sm font-medium text-muted-foreground px-2.5 py-1.5 rounded-lg bg-muted capitalize"
              >
                {{ auth.currentRole() }}
              </span>
              <button
                type="button"
                z-button
                zType="outline"
                zSize="sm"
                class="border-[var(--color-fiserv-orange)] text-[var(--color-fiserv-orange)] hover:bg-[var(--color-fiserv-orange)]/10 text-xs sm:text-sm"
                (click)="logout()"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>
        <main class="container-dashboard py-6 sm:py-8 space-y-6 sm:space-y-8 flex-1">
          <app-summary-panel />
          <section class="space-y-4 sm:space-y-5">
            <h2 class="text-sm sm:text-base font-semibold text-foreground my-3 sm:mb-4">
              Recent Transactions
            </h2>
            <app-transaction-table />
          </section>
        </main>
      </div>
      <aside class="w-80 shrink-0 hidden xl:block max-h-screen overflow-hidden">
        <app-developer-audit-sidebar />
      </aside>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  readonly router = inject(Router);
  readonly store = inject(TransactionStore);
  readonly detailDrawer = inject(DetailDrawerService);
  private readonly streamService = inject(TransactionStreamService);
  private readonly eventBus = inject(ReconciliationEventBus);

  readonly streamRunning = this.store.streamRunning;
  private streamSub: Subscription | null = null;
  private eventSub: Subscription | null = null;

  ngOnInit(): void {
    this.store.loadTransactions();
    this.startStream();
    this.eventSub = this.eventBus.events
      .pipe(filter((e): e is { type: 'transactionSelected'; transaction: Transaction } => e.type === 'transactionSelected'))
      .subscribe((e) => this.detailDrawer.open(e.transaction));
  }

  ngOnDestroy(): void {
    this.stopStream();
    this.eventSub?.unsubscribe();
  }

  startStream(): void {
    if (this.streamSub) return;
    this.store.setStreamRunning(true);
    this.eventBus.streamStarted();
    this.streamSub = this.streamService.getBatchedStream(100).subscribe((batch) => {
      this.store.appendFromStream(batch);
    });
  }

  stopStream(): void {
    if (this.streamSub) {
      this.streamSub.unsubscribe();
      this.streamSub = null;
    }
    this.streamService.stop();
    this.store.setStreamRunning(false);
    this.eventBus.streamStopped();
  }

  openDetail(transaction: Transaction): void {
    this.detailDrawer.open(transaction);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
