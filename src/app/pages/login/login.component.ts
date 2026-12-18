import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  template: `
    <main class="login-page">
      <div class="login-card">
        <div class="login-header">
          <div class="brand-wordmark">HR Backoffice</div>
          <h1>Masuk ke Akun</h1>
          <p class="subtitle">Gunakan kredensial administrator untuk mengakses direktori karyawan.</p>
        </div>

        @if (errorMessage()) {
          <div class="error-banner" role="alert">
            {{ errorMessage() }}
          </div>
        }

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" novalidate>
          <div class="field">
            <label for="username">Username</label>
            <input
              id="username"
              type="text"
              formControlName="username"
              placeholder="admin.hr"
              autocomplete="username"
            />
            @if (loginForm.controls.username.touched && loginForm.controls.username.invalid) {
              <span class="field-error">Username wajib diisi.</span>
            }
          </div>

          <div class="field">
            <label for="password">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••••••"
              autocomplete="current-password"
            />
            @if (loginForm.controls.password.touched && loginForm.controls.password.invalid) {
              <span class="field-error">Password wajib diisi.</span>
            }
          </div>

          <button type="submit" class="btn-primary submit-btn">Masuk ke Dashboard</button>
        </form>

        <p class="demo-hint">Akses demo internal untuk administrator HR.</p>
      </div>
    </main>
  `,
  styles: `
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 16px;
      background-color: var(--color-bg);
    }

    .login-card {
      width: 100%;
      max-width: 420px;
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 32px;
    }

    .login-header {
      margin-bottom: 24px;
    }

    .brand-wordmark {
      font-size: 16px;
      font-weight: 700;
      color: var(--color-primary);
      margin-bottom: 12px;
    }

    h1 {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 6px;
    }

    .subtitle {
      font-size: 14px;
      color: var(--color-text-secondary);
      margin: 0;
    }

    .error-banner {
      background-color: var(--color-danger-surface);
      color: var(--color-danger);
      border: 1px solid var(--color-toast-delete-border);
      border-radius: var(--radius-default);
      padding: 10px 12px;
      font-size: 13px;
      font-weight: 500;
      margin-bottom: 16px;
    }

    .field {
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    label {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text);
    }

    input {
      height: 40px;
      padding: 0 12px;
      border: 1px solid var(--color-border-input);
      border-radius: var(--radius-default);
      background-color: var(--color-surface);
      color: var(--color-text);
      font-size: 14px;
    }

    .field-error {
      font-size: 12px;
      color: var(--color-danger);
    }

    .submit-btn {
      width: 100%;
      margin-top: 8px;
    }

    .demo-hint {
      margin: 20px 0 0;
      padding-top: 16px;
      border-top: 1px solid var(--color-border);
      font-size: 12px;
      color: var(--color-text-muted);
      text-align: center;
    }

    @media (max-width: 768px) {
      .login-card {
        padding: 24px 20px;
      }

      input,
      .submit-btn {
        height: 44px;
      }
    }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly errorMessage = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  onSubmit(): void {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      return;
    }

    const { username, password } = this.loginForm.getRawValue();
    if (this.auth.login(username, password)) {
      this.errorMessage.set(null);
      this.router.navigate(['/employees']);
    } else {
      this.errorMessage.set('Username atau password tidak sesuai.');
    }
  }
}
