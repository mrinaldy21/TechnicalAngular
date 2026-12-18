import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { EMPLOYEE_GROUPS, Employee } from '../../models/employee.model';
import { AuthService } from '../../services/auth.service';
import { EmployeeService, SortField } from '../../services/employee.service';

@Component({
  selector: 'app-employee-list',
  imports: [RouterLink],
  template: `
    <header class="top-header">
      <div class="header-inner">
        <div class="header-left">
          <span class="brand">HR Backoffice</span>
          <span class="nav-active">Daftar Karyawan</span>
        </div>
        <div class="header-right">
          <span class="user-label">{{ auth.currentUser() ?? 'admin.hr' }}</span>
          <button type="button" class="btn-link" (click)="logout()">Keluar</button>
        </div>
      </div>
    </header>

    <main class="page-container">
      <div class="page-head">
        <div>
          <h1>Daftar Karyawan</h1>
          <p class="page-subtitle">Kelola informasi dan data karyawan perusahaan.</p>
        </div>
        <a routerLink="/employees/add" class="btn-primary">+ Tambah Karyawan</a>
      </div>

      @if (employeeService.notification(); as notif) {
        <div
          class="toast-banner"
          [class.toast-edit]="notif.type === 'edit'"
          [class.toast-delete]="notif.type === 'delete'"
          role="status"
        >
          <span>{{ notif.message }}</span>
          <button
            type="button"
            class="toast-close"
            aria-label="Tutup notifikasi"
            (click)="employeeService.clearNotification()"
          >
            ✕
          </button>
        </div>
      }

      <section class="filter-bar" aria-label="Pencarian dan Filter Karyawan">
        <div class="filter-controls">
          <div class="filter-field search-field">
            <label for="search-input" class="sr-only">Cari nama, username, atau email</label>
            <svg class="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path
                d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm4.5-1.5L17 17"
                stroke="currentColor"
                stroke-width="1.75"
                stroke-linecap="round"
              />
            </svg>
            <input
              id="search-input"
              type="search"
              [value]="employeeService.searchQuery()"
              (input)="onSearchInput($event)"
              placeholder="Cari nama, username, atau email..."
            />
            @if (employeeService.searchQuery()) {
              <button
                type="button"
                class="clear-search-btn"
                aria-label="Hapus pencarian"
                (click)="clearSearch()"
              >
                ✕
              </button>
            }
          </div>

          <div class="filter-field">
            <label for="group-filter" class="sr-only">Filter Grup</label>
            <select
              id="group-filter"
              [value]="employeeService.selectedGroup()"
              (change)="onGroupChange($event)"
            >
              <option value="">Semua Grup</option>
              @for (group of groups; track group) {
                <option [value]="group">{{ group }}</option>
              }
            </select>
          </div>
        </div>

        <div class="page-size-field">
          <label for="page-size">Tampilkan</label>
          <select
            id="page-size"
            [value]="employeeService.pageSize()"
            (change)="onPageSizeChange($event)"
          >
            <option [value]="10">10</option>
            <option [value]="25">25</option>
            <option [value]="50">50</option>
          </select>
        </div>
      </section>

      <!-- Desktop Data Table -->
      <div class="table-wrap desktop-only">
        <table>
          <thead>
            <tr>
              <th class="col-no align-center">No.</th>
              <th>
                <button type="button" class="sort-btn" (click)="sort('username')">
                  Username {{ sortIndicator('username') }}
                </button>
              </th>
              <th>
                <button type="button" class="sort-btn" (click)="sort('firstName')">
                  Nama Lengkap {{ sortIndicator('firstName') }}
                </button>
              </th>
              <th>Email</th>
              <th>
                <button type="button" class="sort-btn" (click)="sort('group')">
                  Grup {{ sortIndicator('group') }}
                </button>
              </th>
              <th>Status</th>
              <th class="align-right">
                <button type="button" class="sort-btn" (click)="sort('basicSalary')">
                  Gaji Pokok {{ sortIndicator('basicSalary') }}
                </button>
              </th>
              <th class="align-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            @for (emp of employeeService.pagedEmployees(); track emp.username; let idx = $index) {
              <tr>
                <td class="col-no align-center tabular-nums muted-cell">
                  {{ getRowNumber(idx) }}
                </td>
                <td>
                  <a [routerLink]="['/employees', emp.username]" class="username-link">
                    {{ emp.username }}
                  </a>
                </td>
                <td class="name-cell">{{ emp.firstName }} {{ emp.lastName }}</td>
                <td class="muted-cell">{{ emp.email }}</td>
                <td>{{ emp.group }}</td>
                <td>
                  <span class="status-badge" [class]="statusClass(emp.status)">
                    {{ emp.status }}
                  </span>
                </td>
                <td class="align-right salary-cell tabular-nums">
                  {{ formatSalary(emp.basicSalary) }}
                </td>
                <td class="align-right action-cell">
                  <button
                    type="button"
                    class="btn-edit"
                    [attr.aria-label]="'Edit ' + emp.firstName + ' ' + emp.lastName"
                    (click)="onEdit(emp)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="btn-delete"
                    [attr.aria-label]="'Delete ' + emp.firstName + ' ' + emp.lastName"
                    (click)="onDelete(emp)"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            } @empty {
              <tr>
                <td colspan="8" class="empty-state">
                  Tidak ada karyawan yang cocok dengan kombinasi pencarian dan grup tersebut.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Mobile Compact Employee List -->
      <div class="mobile-list mobile-only" role="list" aria-label="Daftar Karyawan">
        @for (emp of employeeService.pagedEmployees(); track emp.username; let idx = $index) {
          <div class="compact-row" role="listitem">
            <span class="compact-no tabular-nums">{{ getRowNumber(idx) }}</span>
            <a [routerLink]="['/employees', emp.username]" class="compact-main">
              <span class="compact-name">{{ emp.firstName }} {{ emp.lastName }}</span>
              <span class="compact-meta">&#64;{{ emp.username }} · {{ emp.group }}</span>
            </a>
            <span class="status-badge compact-badge" [class]="statusClass(emp.status)">
              {{ emp.status }}
            </span>
            <div class="compact-menu-wrap">
              <button
                type="button"
                class="compact-menu-btn"
                [attr.aria-label]="'Aksi untuk ' + emp.firstName + ' ' + emp.lastName"
                [attr.aria-expanded]="openMenuUsername() === emp.username"
                (click)="toggleMobileMenu(emp.username)"
              >
                ⋮
              </button>
              @if (openMenuUsername() === emp.username) {
                <div class="compact-dropdown" role="menu">
                  <a
                    [routerLink]="['/employees', emp.username]"
                    class="dropdown-item"
                    role="menuitem"
                    (click)="closeMobileMenu()"
                  >
                    Lihat Detail
                  </a>
                  <button
                    type="button"
                    class="dropdown-item"
                    role="menuitem"
                    (click)="onEdit(emp); closeMobileMenu()"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="dropdown-item dropdown-danger"
                    role="menuitem"
                    (click)="onDelete(emp); closeMobileMenu()"
                  >
                    Delete
                  </button>
                </div>
              }
            </div>
          </div>
        } @empty {
          <div class="empty-state">
            Tidak ada karyawan yang cocok dengan kombinasi pencarian dan grup tersebut.
          </div>
        }
      </div>

      <footer class="pagination-bar">
        <p class="pagination-info">{{ paginationSummary() }}</p>
        <div class="pagination-controls">
          <button
            type="button"
            class="page-btn"
            [disabled]="employeeService.currentPage() <= 1"
            (click)="employeeService.setPage(employeeService.currentPage() - 1)"
          >
            ‹ Sebelumnya
          </button>
          <span class="page-indicator tabular-nums">
            Halaman {{ employeeService.currentPage() }} dari {{ employeeService.totalPages() }}
          </span>
          <button
            type="button"
            class="page-btn"
            [disabled]="employeeService.currentPage() >= employeeService.totalPages()"
            (click)="employeeService.setPage(employeeService.currentPage() + 1)"
          >
            Berikutnya ›
          </button>
        </div>
      </footer>
    </main>
  `,
  styles: `
    .page-container {
      max-width: 1280px;
      margin: 0 auto;
      padding: 28px 32px 48px;
    }

    .page-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 20px;
    }

    h1 {
      font-size: 28px;
      font-weight: 600;
      line-height: 1.2;
    }

    .page-subtitle {
      margin: 4px 0 0;
      font-size: 14px;
      color: var(--color-text-secondary);
    }

    .toast-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-radius: var(--radius-default);
      font-size: 14px;
      font-weight: 500;
      margin-bottom: 16px;
    }

    .toast-edit {
      background-color: var(--color-warning-surface);
      color: var(--color-warning);
      border: 1px solid var(--color-toast-edit-border);
    }

    .toast-delete {
      background-color: var(--color-danger-surface);
      color: var(--color-danger);
      border: 1px solid var(--color-toast-delete-border);
    }

    .toast-close {
      background: none;
      border: 0;
      color: inherit;
      cursor: pointer;
      font-size: 14px;
      padding: 4px 6px;
    }

    .filter-bar {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 12px 16px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
    }

    .filter-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      flex: 1;
    }

    .search-field {
      position: relative;
      flex: 1;
      min-width: 220px;
      max-width: 360px;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      width: 16px;
      height: 16px;
      color: var(--color-text-muted);
      pointer-events: none;
    }

    .search-field input {
      padding-left: 36px;
      padding-right: 32px;
    }

    .clear-search-btn {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: 0;
      color: var(--color-text-muted);
      cursor: pointer;
      font-size: 12px;
      padding: 4px;
    }

    .filter-bar input,
    .filter-bar select {
      height: 38px;
      padding: 0 12px;
      border: 1px solid var(--color-border-input);
      border-radius: var(--radius-default);
      background-color: var(--color-surface);
      color: var(--color-text);
      font-size: 14px;
      width: 100%;
    }

    .page-size-field {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: var(--color-text-secondary);
    }

    .page-size-field select {
      width: auto;
    }

    .table-wrap {
      overflow-x: auto;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background-color: var(--color-surface);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 920px;
    }

    th {
      text-align: left;
      padding: 12px 16px;
      font-size: 12px;
      font-weight: 600;
      color: var(--color-text-secondary);
      background-color: var(--color-surface-secondary);
      border-bottom: 1px solid var(--color-border);
      white-space: nowrap;
    }

    td {
      padding: 14px 16px;
      font-size: 14px;
      border-bottom: 1px solid var(--color-border);
      vertical-align: middle;
    }

    tbody tr:hover {
      background-color: var(--color-surface-hover);
    }

    tbody tr:last-child td {
      border-bottom: 0;
    }

    .col-no {
      width: 56px;
    }

    .align-center {
      text-align: center;
    }

    .align-right {
      text-align: right;
    }

    .sort-btn {
      background: none;
      border: 0;
      padding: 0;
      font: inherit;
      color: inherit;
      cursor: pointer;
    }

    .username-link {
      color: var(--color-primary);
      font-weight: 500;
    }

    .username-link:hover {
      text-decoration: underline;
    }

    .muted-cell {
      color: var(--color-text-secondary);
    }

    .salary-cell {
      font-weight: 500;
      white-space: nowrap;
    }

    .action-cell {
      white-space: nowrap;
    }

    .empty-state {
      text-align: center;
      padding: 40px 16px;
      color: var(--color-text-secondary);
    }

    .pagination-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 16px;
    }

    .pagination-info {
      margin: 0;
      font-size: 14px;
      color: var(--color-text-secondary);
    }

    .pagination-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .page-btn {
      height: 36px;
      padding: 0 14px;
      border-radius: var(--radius-default);
      border: 1px solid var(--color-border-strong);
      background-color: var(--color-surface);
      color: var(--color-text);
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
    }

    .page-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .page-indicator {
      font-size: 14px;
      font-weight: 500;
    }

    .mobile-only {
      display: none;
    }

    .compact-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      background-color: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
    }

    .compact-row:last-child {
      border-bottom: 0;
    }

    .compact-no {
      width: 28px;
      font-size: 13px;
      font-weight: 600;
      color: var(--color-text-muted);
      text-align: center;
      flex-shrink: 0;
    }

    .compact-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .compact-name {
      font-size: 14px;
      font-weight: 600;
      color: var(--color-text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .compact-meta {
      font-size: 12px;
      color: var(--color-text-secondary);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .compact-menu-wrap {
      position: relative;
      flex-shrink: 0;
    }

    .compact-menu-btn {
      width: 44px;
      height: 44px;
      border: 0;
      background: transparent;
      color: var(--color-text-secondary);
      font-size: 18px;
      cursor: pointer;
      border-radius: var(--radius-default);
    }

    .compact-dropdown {
      position: absolute;
      right: 0;
      top: 44px;
      z-index: 20;
      min-width: 148px;
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
      padding: 4px;
      display: flex;
      flex-direction: column;
    }

    .dropdown-item {
      display: block;
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border: 0;
      background: transparent;
      color: var(--color-text);
      font-size: 14px;
      border-radius: var(--radius-sm);
      cursor: pointer;
    }

    .dropdown-item:hover {
      background-color: var(--color-surface-secondary);
    }

    .dropdown-danger {
      color: var(--color-danger);
    }

    @media (max-width: 768px) {
      .desktop-only {
        display: none;
      }

      .mobile-only {
        display: block;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-md);
        overflow: visible;
      }

      .header-inner,
      .page-container {
        padding-left: 16px;
        padding-right: 16px;
      }

      .page-head {
        flex-direction: column;
        align-items: stretch;
      }

      .btn-primary {
        width: 100%;
        height: 44px;
      }

      .filter-bar input,
      .filter-bar select,
      .page-btn {
        height: 44px;
      }
    }
  `,
})
export class EmployeeListComponent {
  readonly auth = inject(AuthService);
  readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);

  readonly groups = EMPLOYEE_GROUPS;
  readonly openMenuUsername = signal<string | null>(null);

  readonly paginationSummary = computed(() => {
    const total = this.employeeService.totalItems();
    if (total === 0) return 'Menampilkan 0 karyawan';
    const page = this.employeeService.currentPage();
    const size = this.employeeService.pageSize();
    const start = (page - 1) * size + 1;
    const end = Math.min(page * size, total);
    return `Menampilkan ${start}–${end} dari ${total} karyawan`;
  });

  getRowNumber(rowIndex: number): number {
    return (this.employeeService.currentPage() - 1) * this.employeeService.pageSize() + rowIndex + 1;
  }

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

  toggleMobileMenu(username: string): void {
    this.openMenuUsername.update((current) => (current === username ? null : username));
  }

  closeMobileMenu(): void {
    this.openMenuUsername.set(null);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.employeeService.setSearchQuery(value);
  }

  clearSearch(): void {
    this.employeeService.setSearchQuery('');
  }

  onGroupChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.employeeService.setSelectedGroup(value);
  }

  onPageSizeChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    this.employeeService.setPageSize(value);
  }

  sort(field: SortField): void {
    this.employeeService.toggleSort(field);
  }

  sortIndicator(field: SortField): string {
    if (this.employeeService.sortField() !== field) return '↕';
    return this.employeeService.sortDirection() === 'asc' ? '↑' : '↓';
  }

  onEdit(emp: Employee): void {
    this.employeeService.triggerEditNotification(emp);
  }

  onDelete(emp: Employee): void {
    this.employeeService.triggerDeleteNotification(emp);
  }

  formatSalary(amount: number): string {
    const formatted = new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
    return `Rp. ${formatted}`;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
