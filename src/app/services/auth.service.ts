import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _isLoggedIn = signal<boolean>(false);
  private readonly _currentUser = signal<string | null>(null);

  readonly isLoggedIn = this._isLoggedIn.asReadonly();
  readonly currentUser = this._currentUser.asReadonly();

  login(username: string, password: string): boolean {
    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (trimmedUser === 'admin.hr' && trimmedPass === 'admin1234') {
      this._isLoggedIn.set(true);
      this._currentUser.set(trimmedUser);
      return true;
    }
    return false;
  }

  logout(): void {
    this._isLoggedIn.set(false);
    this._currentUser.set(null);
  }
}
