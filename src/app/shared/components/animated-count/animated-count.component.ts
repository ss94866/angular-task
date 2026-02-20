import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

@Component({
  selector: 'app-animated-count',
  template: `{{ displayValue() }}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnimatedCountComponent {
  private readonly cdr = inject(ChangeDetectorRef);

  readonly value = input<number>(0);

  readonly displayValue = signal(0);

  private rafId: number | null = null;

  constructor() {
    effect(
      (onCleanup) => {
        const target = this.value();
        const start = untracked(() => this.displayValue());
        if (start === target) return;

        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }

        const duration = 1200;
        const startTime = performance.now();

        const animate = (currentTime: number) => {
          this.rafId = null;
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(start + (target - start) * eased);
          this.displayValue.set(current);
          this.cdr.markForCheck();
          if (progress < 1) {
            this.rafId = requestAnimationFrame(animate);
          }
        };
        this.rafId = requestAnimationFrame(animate);

        onCleanup(() => {
          if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
          }
        });
      },
      { allowSignalWrites: true },
    );
  }
}
