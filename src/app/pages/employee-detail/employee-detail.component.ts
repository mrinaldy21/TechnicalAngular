import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-employee-detail',
  imports: [RouterLink],
  template: `
    <header class="top-header">
      <div class="header-inner">
        <div class="header-left">
          <span class="brand">HR Backoffice</span>
          <nav aria-label="Breadcrumb" class="breadcrumb">
            <a routerLink="/employees">Daftar Karyawan</a>
            <span aria-hidden="true">/</span>
            <span class="breadcrumb-current">Detail Karyawan</span>
          </nav>
        </div>
      </div>
    </header>

    <main class="page-container">
      @if (employee(); as emp) {
        <div class="detail-head">
          <div>
            <h1>{{ emp.firstName }} {{ emp.lastName }}</h1>
            <p class="subtitle">&#64;{{ emp.username }} · {{ emp.group }}</p>
          </div>
          <span class="status-badge" [class]="statusClass(emp.status)">{{ emp.status }}</span>
        </div>

        <section class="detail-card" aria-label="Informasi Detail Karyawan">
          <div class="detail-row">
            <div class="detail-item">
              <span class="label">Email</span>
              <span class="value">{{ emp.email }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Basic Salary</span>
              <span class="value salary tabular-nums">{{ formatSalary(emp.basicSalary) }}</span>
            </div>
          </div>

          <hr class="hairline" />

          <div class="detail-row">
            <div class="detail-item">
              <span class="label">First Name</span>
              <span class="value">{{ emp.firstName }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Last Name</span>
              <span class="value">{{ emp.lastName }}</span>
            </div>
          </div>

          <hr class="hairline" />

          <div class="detail-row">
            <div class="detail-item">
              <span class="label">Birth Date</span>
              <span class="value">{{ formatDate(emp.birthDate) }}</span>
            </div>
            <div class="detail-item">
              <span class="label">Description</span>
              <span class="value">{{ formatDateTime(emp.description) }}</span>
            </div>
          </div>

          <div class="detail-footer">
            <p class="state-note">
              Menekan "OK" akan kembali ke Daftar Karyawan dengan mempertahankan filter &amp; pencarian sebelumnya.
            </p>
            <a routerLink="/employees" class="btn-primary btn-ok">OK</a>
          </div>
        </section>
      } @else {
        <section class="detail-card">
          <h2>Karyawan tidak ditemukan</h2>
          <p class="state-note">Data karyawan yang Anda cari tidak tersedia.</p>
          <div class="detail-footer">
            <a routerLink="/employees" class="btn-primary btn-ok">OK</a>
          </div>
        </section>
      }
    </main>
  `,
  styles: `
    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: var(--color-text-secondary);
    }

    .breadcrumb a:hover {
      color: var(--color-text);
      text-decoration: underline;
    }

    .breadcrumb-current {
      color: var(--color-text);
      font-weight: 500;
    }

    .page-container {
      max-width: 880px;
      margin: 0 auto;
      padding: 28px 24px 48px;
    }

    .detail-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
    }

    h1 {
      font-size: 28px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .subtitle {
      font-size: 14px;
      color: var(--color-text-secondary);
      margin: 0;
    }

    .detail-card {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 28px;
    }

    .detail-row {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .label {
      font-size: 12px;
      font-weight: 600;
      color: var(--color-text-muted);
    }

    .value {
      font-size: 14px;
      color: var(--color-text);
    }

    .salary {
      font-size: 18px;
      font-weight: 600;
      color: var(--color-primary);
    }

    .hairline {
      border: 0;
      border-top: 1px solid var(--color-border);
      margin: 20px 0;
    }

    .detail-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--color-border);
    }

    .state-note {
      margin: 0;
      font-size: 13px;
      color: var(--color-text-secondary);
    }

    .btn-ok {
      min-width: 120px;
    }

    @media (max-width: 768px) {
      .page-container {
        padding: 20px 16px 40px;
      }

      .detail-card {
        padding: 20px;
      }

      .detail-row {
        grid-template-columns: 1fr;
      }

      .detail-footer {
        flex-direction: column;
        align-items: stretch;
      }

      .btn-ok {
        width: 100%;
        height: 44px;
      }
    }
  `,
})
export class EmployeeDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly employeeService = inject(EmployeeService);

  private readonly username = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('username') ?? '')),
    { initialValue: '' }
  );

  readonly employee = computed(() => this.employeeService.getByUsername(this.username()));

  statusClass(status: Employee['status']): string {
    switch (status) {
      case 'Active':
        return 'badge-active';
      case 'Leave':
        return 'badge-leave';
      case 'Probation':
        return 'badge-probation';
      case 'Contract':
        return 'badge-contract';
    }
  }

  formatSalary(amount: number): string {
    const formatted = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    return `Rp. ${formatted}`;
  }

  formatDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  formatDateTime(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }
}
