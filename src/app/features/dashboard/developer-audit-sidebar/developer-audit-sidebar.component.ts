import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { AuditLogService, type AuditLogEntry, type AuditLogEntryType } from '../../../core/services/audit-log.service';
import { ZardButtonComponent } from '@/components/button/button.component';

@Component({
  selector: 'app-developer-audit-sidebar',
  standalone: true,
  imports: [ZardButtonComponent, DatePipe],
  template: `
    <div class="flex flex-col h-screen bg-muted/30 border-l border-border">
      <div class="flex items-center justify-between gap-2 p-3 border-b border-border shrink-0">
        <h3 class="text-sm font-semibold text-foreground">Developer Audit</h3>
        <div class="flex items-center gap-1">
          <button
            type="button"
            z-button
            zType="ghost"
            zSize="sm"
            class="text-xs"
            (click)="clear()"
          >
            Clear
          </button>
          <button
            type="button"
            z-button
            zType="ghost"
            zSize="sm"
            class="text-xs"
            (click)="toggleOpen()"
          >
            {{ open() ? 'Collapse' : 'Expand' }}
          </button>
        </div>
      </div>
      <div
        #logContainer
        class="flex flex-col min-h-0 transition-[flex-grow,max-height] duration-200 ease-out"
        [class.flex-1]="open()"
        [class.max-h-0]="!open()"
        [class.overflow-auto]="open()"
        [class.overflow-hidden]="!open()"
        [class.p-2]="open()"
        [class.space-y-1]="open()"
      >
        @for (entry of audit.logs(); track entry.id) {
          <div
            class="rounded-md px-2 py-1.5 text-xs border border-transparent shrink-0"
            [class]="getEntryClass(entry.type)"
          >
            <div class="flex items-baseline justify-between gap-2">
              <span class="font-medium shrink-0">{{ entry.type }}</span>
              @if (entry.latencyMs !== undefined) {
                <span class="tabular-nums text-muted-foreground">{{ entry.latencyMs }}ms</span>
              }
            </div>
            <p class="mt-0.5 text-foreground break-words">{{ entry.message }}</p>
            @if (entry.details) {
              <p class="mt-0.5 text-muted-foreground text-[10px] break-all">{{ entry.details }}</p>
            }
            <p class="mt-0.5 text-muted-foreground text-[10px]">
              {{ entry.timestamp | date : 'mediumTime' }}
            </p>
          </div>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeveloperAuditSidebarComponent {
  readonly audit = inject(AuditLogService);
  readonly open = signal(true);
  private readonly logContainerRef = viewChild<ElementRef<HTMLDivElement>>('logContainer');

  constructor() {
    effect(() => {
      this.audit.logs();
      if (!this.open()) return;
      const el = this.logContainerRef()?.nativeElement;
      if (el) {
        setTimeout(() => { el.scrollTop = el.scrollHeight; }, 0);
      }
    });
  }

  toggleOpen(): void {
    this.open.update((v) => !v);
  }

  clear(): void {
    this.audit.clear();
  }

  getEntryClass(type: AuditLogEntryType): string {
    switch (type) {
      case 'state':
        return 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800';
      case 'api':
        return 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800';
      case 'retry':
        return 'bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800';
      default:
        return 'bg-muted/50';
    }
  }
}
