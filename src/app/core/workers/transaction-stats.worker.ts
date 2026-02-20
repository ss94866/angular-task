/**
 * Web Worker: computes ACH / Card / Wire counts and totals off the main thread.
 * Receives serializable transaction list; posts back stats.
 */
export interface TransactionMessage {
  id: string;
  type: string;
  amount: number;
  status: string;
  date: string;
}

export interface TransactionStatsResult {
  achCount: number;
  cardCount: number;
  wireCount: number;
  achTotal: number;
  cardTotal: number;
  wireTotal: number;
}

function sumAmounts(list: TransactionMessage[]): number {
  return list.reduce((acc, t) => acc + t.amount, 0);
}

addEventListener('message', ({ data }: MessageEvent<TransactionMessage[]>) => {
  const list = data ?? [];
  const ach = list.filter((t) => t.type === 'ACH');
  const card = list.filter((t) => t.type === 'Card');
  const wire = list.filter((t) => t.type === 'Wire');
  const result: TransactionStatsResult = {
    achCount: ach.length,
    cardCount: card.length,
    wireCount: wire.length,
    achTotal: sumAmounts(ach),
    cardTotal: sumAmounts(card),
    wireTotal: sumAmounts(wire),
  };
  postMessage(result);
});
