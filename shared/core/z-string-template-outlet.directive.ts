import {
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';

@Directive({
  selector: '[zStringTemplateOutlet]',
  standalone: true,
})
export class ZardStringTemplateOutletDirective<T = unknown> {
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly defaultTemplate = inject(TemplateRef<T>, { optional: true });

  readonly zStringTemplateOutlet = input<TemplateRef<T> | string | null>(null);

  constructor() {
    effect(() => {
      const value = this.zStringTemplateOutlet();
      this.viewContainer.clear();
      if (value === null || value === undefined) return;
      if (typeof value === 'string' && this.defaultTemplate) {
        this.viewContainer.createEmbeddedView(this.defaultTemplate, {
          $implicit: value,
          title: value,
        } as unknown as T);
      } else if (value instanceof TemplateRef) {
        this.viewContainer.createEmbeddedView(value);
      }
    });
  }
}
