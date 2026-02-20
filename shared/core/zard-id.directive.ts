import { Directive, input } from '@angular/core';

let idCounter = 0;

@Directive({
  selector: '[zardId]',
  standalone: true,
  exportAs: 'zardId',
})
export class ZardIdDirective {
  readonly zardId = input<string>('zard');
  readonly elementId = `zard-${++idCounter}`;

  id(): string {
    return this.elementId;
  }
}
