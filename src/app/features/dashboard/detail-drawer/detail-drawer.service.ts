import { inject, Injectable } from '@angular/core';
import { ZardSheetService } from '@/components/sheet/sheet.service';
import { DetailDrawerContentComponent } from './detail-drawer-content.component';
import { TransactionApiService } from '../../../core/services/transaction-api.service';
import { type Transaction } from '../../../core/services/transaction.store';
import { take } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class DetailDrawerService {
  private readonly sheet = inject(ZardSheetService);
  private readonly api = inject(TransactionApiService);

  open(transaction: Transaction): void {
    this.api.getAuditTrail(transaction.id).pipe(take(1)).subscribe((auditEvents) => {
      this.sheet.create({
        zTitle: transaction.id,
        zDescription: `${transaction.type} · \$${transaction.amount.toFixed(2)}`,
        zContent: DetailDrawerContentComponent,
        zData: { transaction, auditEvents },
        zSide: 'right',
        zWidth: 'min(420px, 100vw)',
        zHideFooter: true,
        zCustomClasses: 'rounded-l-2xl shadow-2xl',
      });
    });
  }
}
