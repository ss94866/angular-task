import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { TransactionStore } from './transaction.store';

export interface TransactionStats {
  achCount: number;
  cardCount: number;
  wireCount: number;
  achTotal: number;
  cardTotal: number;
  wireTotal: number;
}

@Injectable({
  providedIn: 'root',
})
export class TransactionStatsFacade {
  private readonly store = inject(TransactionStore);

  private readonly stats = signal<TransactionStats>({
    achCount: 0,
    cardCount: 0,
    wireCount: 0,
    achTotal: 0,
    cardTotal: 0,
    wireTotal: 0,
  });

  readonly achCount = computed(() => this.stats().achCount);
  readonly cardCount = computed(() => this.stats().cardCount);
  readonly wireCount = computed(() => this.stats().wireCount);
  readonly achTotal = computed(() => this.stats().achTotal);
  readonly cardTotal = computed(() => this.stats().cardTotal);
  readonly wireTotal = computed(() => this.stats().wireTotal);

  private worker: Worker | null = null;

  constructor() {
    this.initWorker();
    effect(() => {
      const list = this.store.transactionsData();
      if (this.worker) {
        const payload = list.map((t) => ({
          id: t.id,
          type: t.type,
          amount: t.amount,
          status: t.status,
          date: t.date,
        }));
        this.worker.postMessage(payload);
      } else {
        this.computeStats(list);
      }
    });
  }

  private initWorker(): void {
    try {
      if (typeof Worker !== 'undefined') {
        this.worker = new Worker(
          new URL('../workers/transaction-stats.worker', import.meta.url),
          { type: 'module' },
        );
        this.worker.onmessage = ({ data }: MessageEvent<TransactionStats>) => {
          this.stats.set(data);
        };
        this.worker.onerror = () => {
          this.worker = null;
        };
      }
    } catch {
      this.worker = null;
    }
  }

  private computeStats(list: { type: string; amount: number }[]): void {
    const ach = list.filter((t) => t.type === 'ACH');
    const card = list.filter((t) => t.type === 'Card');
    const wire = list.filter((t) => t.type === 'Wire');
    const sum = (arr: { amount: number }[]) => arr.reduce((acc, t) => acc + t.amount, 0);
    this.stats.set({
      achCount: ach.length,
      cardCount: card.length,
      wireCount: wire.length,
      achTotal: sum(ach),
      cardTotal: sum(card),
      wireTotal: sum(wire),
    });
  }
}
