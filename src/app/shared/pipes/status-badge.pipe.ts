import { Pipe, PipeTransform } from '@angular/core';
import type { TransactionStatus } from '../../core/services/transaction.store';

export interface StatusBadgeConfig {
  zType: 'default' | 'secondary' | 'destructive' | 'outline';
  label: string;
}

@Pipe({
  name: 'statusBadge',
  standalone: true,
})
export class StatusBadgePipe implements PipeTransform {
  private static readonly CONFIG: Record<TransactionStatus, StatusBadgeConfig> = {
    pending: { zType: 'secondary', label: 'Pending' },
    completed: { zType: 'default', label: 'Completed' },
    failed: { zType: 'destructive', label: 'Failed' },
    processing: { zType: 'outline', label: 'Processing' },
  };

  transform(status: TransactionStatus): StatusBadgeConfig {
    return StatusBadgePipe.CONFIG[status] ?? { zType: 'secondary', label: status };
  }
}
