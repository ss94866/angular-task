import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ZardButtonComponent } from '@/components/button/button.component';
import { ZardCardComponent } from '@/components/card/card.component';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, ZardButtonComponent, ZardCardComponent],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-muted/50 p-4">
      <z-card
        class="w-full max-w-md shadow-xl border-l-4 border-l-[var(--color-fiserv-orange)]"
        zTitle="Fiserv Operations Login"
        [zHeaderBorder]="true"
      >
        <div class="flex items-center gap-2 mb-4">
          <div class="w-1 h-6 rounded-full bg-[var(--color-fiserv-orange)]" aria-hidden="true"></div>
          <p class="text-sm text-muted-foreground">Bank operations portal</p>
        </div>
        <form (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label for="username" class="block text-sm font-medium mb-1 text-foreground">Username</label>
            <input
              id="username"
              type="text"
              name="username"
              [(ngModel)]="username"
              class="w-full px-3 py-2.5 border border-border rounded-md focus:ring-2 focus:ring-[var(--color-fiserv-orange)]/30 focus:border-[var(--color-fiserv-orange)] outline-none transition-colors"
              autocomplete="username"
              required
            />
          </div>
          <div>
            <label for="password" class="block text-sm font-medium mb-1 text-foreground">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              [(ngModel)]="password"
              class="w-full px-3 py-2.5 border border-border rounded-md focus:ring-2 focus:ring-[var(--color-fiserv-orange)]/30 focus:border-[var(--color-fiserv-orange)] outline-none transition-colors"
              autocomplete="current-password"
              required
            />
          </div>
          @if (error()) {
            <p class="text-sm text-destructive">{{ error() }}</p>
          }
          <button
            type="submit"
            z-button
            zFull
            [zDisabled]="loading()"
          >
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>
      </z-card>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  username = '';
  password = '';
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  onSubmit(): void {
    this.error.set(null);
    this.loading.set(true);
    if (this.auth.login(this.username, this.password)) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set('Invalid credentials. Try admin/admin or any non-empty values.');
    }
    this.loading.set(false);
  }
}
