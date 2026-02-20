import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ZardCardComponent } from '@/components/card/card.component';
import { AnimatedCountComponent } from '../../../shared/components/animated-count/animated-count.component';
import { TransactionStore } from '../../../core/services/transaction.store';
import { TransactionStatsFacade } from '../../../core/services/transaction-stats-facade.service';
import { ReconciliationEventBus } from '../../../core/event-bus/reconciliation-event-bus.service';

@Component({
  selector: 'app-summary-panel',
  imports: [ZardCardComponent, AnimatedCountComponent],
  template: `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
      <z-card
        zTitle="ACH"
        [zHeaderBorder]="true"
        [class]="CARD_BASE + ' border-l-4 border-l-[var(--color-fiserv-orange)]'"
        (click)="eventBus.summaryCardClicked('ACH')"
      >
        <div class="flex items-baseline gap-1">
          <span
            class="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight bg-gradient-to-r from-[var(--color-fiserv-orange)] to-[var(--color-fiserv-orange-dark)] bg-clip-text text-transparent"
          >
            <app-animated-count [value]="stats.achCount()" />
          </span>
        </div>
        <p class="text-xs sm:text-sm text-muted-foreground mt-2 font-medium">ACH transactions</p>
      </z-card>
      <z-card
        zTitle="Card"
        [zHeaderBorder]="true"
        [class]="CARD_BASE + ' border-l-4 border-l-[var(--color-fiserv-orange)]'"
        (click)="eventBus.summaryCardClicked('Card')"
      >
        <div class="flex items-baseline gap-1">
          <span
            class="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight bg-gradient-to-r from-[var(--color-fiserv-orange)] to-[var(--color-fiserv-orange-dark)] bg-clip-text text-transparent"
          >
            <app-animated-count [value]="stats.cardCount()" />
          </span>
        </div>
        <p class="text-xs sm:text-sm text-muted-foreground mt-2 font-medium">Card transactions</p>
      </z-card>
      <z-card
        zTitle="Wire"
        [zHeaderBorder]="true"
        [class]="CARD_BASE + ' sm:col-span-2 lg:col-span-1 border-l-4 border-l-[var(--color-fiserv-orange)]'"
        (click)="eventBus.summaryCardClicked('Wire')"
      >
        <div class="flex items-baseline gap-1">
          <span
            class="text-3xl sm:text-4xl font-bold tabular-nums tracking-tight bg-gradient-to-r from-[var(--color-fiserv-orange)] to-[var(--color-fiserv-orange-dark)] bg-clip-text text-transparent"
          >
            <app-animated-count [value]="stats.wireCount()" />
          </span>
        </div>
        <p class="text-xs sm:text-sm text-muted-foreground mt-2 font-medium">Wire transactions</p>
      </z-card>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryPanelComponent {
  readonly store = inject(TransactionStore);
  readonly stats = inject(TransactionStatsFacade);
  readonly eventBus = inject(ReconciliationEventBus);

  protected readonly CARD_BASE =
    'rounded-2xl overflow-hidden transition-all duration-300 border border-border/60 ' +
    'bg-gradient-to-br from-white to-slate-50/80 shadow-sm hover:shadow-xl hover:scale-[1.02] ' +
    'hover:border-[var(--color-fiserv-orange)]/30';
}
