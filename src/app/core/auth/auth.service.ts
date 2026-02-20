import { Injectable, signal } from '@angular/core';

export type UserRole = 'admin' | 'operations' | 'viewer';

const TOKEN_KEY = 'fiserv_auth_token';

/** Mock role used when session is restored from token. Replace with API call later. */
const DEFAULT_MOCK_ROLE: UserRole = 'operations';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly token = signal<string | null>(this.loadToken());
  /** Role is in-memory only (never in localStorage). For now a mock; later will come from API. */
  private readonly role = signal<UserRole | null>(this.token() ? DEFAULT_MOCK_ROLE : null);

  readonly isAuthenticated = () => !!this.token();
  readonly currentRole = this.role.asReadonly();

  login(username: string, password: string): boolean {
    if (!username.trim() || !password.trim()) {
      return false;
    }
    const mockToken = `mock-jwt-${Date.now()}-${username}`;
    const mockRole: UserRole = username.toLowerCase() === 'admin' ? 'admin' : 'operations';
    this.token.set(mockToken);
    this.role.set(mockRole);
    localStorage.setItem(TOKEN_KEY, mockToken);
    return true;
  }

  logout(): void {
    this.token.set(null);
    this.role.set(null);
    localStorage.removeItem(TOKEN_KEY);
  }

  getToken(): string | null {
    return this.token();
  }

  hasRole(allowedRoles: UserRole[]): boolean {
    const r = this.role();
    return r !== null && allowedRoles.includes(r);
  }

  /**
   * Set role (for when you replace mock with API: call this with the role from the API).
   */
  setRole(role: UserRole | null): void {
    this.role.set(role);
  }

  private loadToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  }
}
