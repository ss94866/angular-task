import { inject, Injectable, signal } from '@angular/core';

export type AuditLogEntryType = 'state' | 'api' | 'retry';

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  type: AuditLogEntryType;
  message: string;
  details?: string;
  latencyMs?: number;
}

const MAX_ENTRIES = 200;

@Injectable({
  providedIn: 'root',
})
export class AuditLogService {
  private readonly entries = signal<AuditLogEntry[]>([]);
  private idSeq = 0;

  readonly logs = this.entries.asReadonly();

  log(type: AuditLogEntryType, message: string, details?: string, latencyMs?: number): void {
    const entry: AuditLogEntry = {
      id: `log-${++this.idSeq}`,
      timestamp: Date.now(),
      type,
      message,
      details,
      latencyMs,
    };
    this.entries.update((list) => [...list, entry].slice(-MAX_ENTRIES));
  }

  logState(message: string, details?: string): void {
    this.log('state', message, details);
  }

  logApi(message: string, latencyMs?: number, details?: string): void {
    this.log('api', message, details, latencyMs);
  }

  logRetry(message: string, details?: string): void {
    this.log('retry', message, details);
  }

  clear(): void {
    this.entries.set([]);
  }
}
