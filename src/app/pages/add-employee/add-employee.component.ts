import { Component, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EMPLOYEE_GROUPS, EMPLOYEE_STATUSES, Employee } from '../../models/employee.model';
import { EmployeeService } from '../../services/employee.service';

function salaryPositiveValidator(control: AbstractControl): ValidationErrors | null {
  const digits = String(control.value ?? '').replace(/\D/g, '');
  const num = Number(digits);
  return !digits || Number.isNaN(num) || num <= 0 ? { min: true } : null;
}
function maxTodayValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  const selected = new Date(control.value);
  const now = new Date();
  return selected > now ? { maxToday: true } : null;
}

@Component({
  selector: 'app-add-employee',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <header class="top-header">
      <div class="header-inner">
        <div class="header-left">
          <span class="brand">HR Backoffice</span>
          <nav aria-label="Breadcrumb" class="breadcrumb">
            <a routerLink="/employees">Daftar Karyawan</a>
            <span aria-hidden="true">/</span>
            <span class="breadcrumb-current">Tambah Karyawan</span>
          </nav>
        </div>
      </div>
    </header>

    <main class="page-container">
      <div class="page-head">
        <h1>Tambah Karyawan</h1>
        <p class="mandatory-note">Semua kolom bertanda * wajib diisi sebelum menyimpan data.</p>
      </div>

      <form class="form-card" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="username">Username *</label>
            <input id="username" type="text" formControlName="username" placeholder="dewi.lestari" />
            @if (isInvalid('username')) {
              <span class="field-error">Username wajib diisi.</span>
            }
          </div>

          <div class="field">
            <label for="email">Email *</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="dewi.lestari@karyakala.id"
            />
            @if (isInvalid('email')) {
              <span class="field-error">Masukkan alamat email yang valid.</span>
            }
          </div>

          <div class="field">
            <label for="firstName">First Name *</label>
            <input id="firstName" type="text" formControlName="firstName" placeholder="Dewi" />
            @if (isInvalid('firstName')) {
              <span class="field-error">First name wajib diisi.</span>
            }
          </div>

          <div class="field">
            <label for="lastName">Last Name *</label>
            <input id="lastName" type="text" formControlName="lastName" placeholder="Lestari" />
            @if (isInvalid('lastName')) {
              <span class="field-error">Last name wajib diisi.</span>
            }
          </div>

          <div class="field">
            <label for="birthDate">Birth Date * (Maks. hari ini)</label>
            <input
              id="birthDate"
              type="date"
              formControlName="birthDate"
              [max]="maxDate"
            />
            @if (form.controls.birthDate.touched && form.controls.birthDate.hasError('required')) {
              <span class="field-error">Tanggal lahir wajib diisi.</span>
            } @else if (form.controls.birthDate.touched && form.controls.birthDate.hasError('maxToday')) {
              <span class="field-error">Tanggal lahir tidak boleh melebihi hari ini.</span>
            }
          </div>

          <div class="field">
            <label for="basicSalary">Basic Salary * (Angka)</label>
            <input
              id="basicSalary"
              type="text"
              inputmode="numeric"
              formControlName="basicSalary"
              (input)="onSalaryInput($event)"
              placeholder="1.000.000"
            />
            @if (isInvalid('basicSalary')) {
              <span class="field-error">Gaji pokok harus berupa angka lebih dari 0.</span>
            }
          </div>

          <div class="field">
            <label for="status">Status *</label>
            <select id="status" formControlName="status">
              <option value="">Pilih status...</option>
              @for (status of statuses; track status) {
                <option [value]="status">{{ status }}</option>
              }
            </select>
            @if (isInvalid('status')) {
              <span class="field-error">Status wajib dipilih.</span>
            }
          </div>

          <div class="field">
            <label for="description">Description * (Datetime)</label>
            <input id="description" type="datetime-local" formControlName="description" />
            @if (isInvalid('description')) {
              <span class="field-error">Description datetime wajib diisi.</span>
            }
          </div>
        </div>

        <div class="field group-field">
          <label for="group-trigger">Group *</label>
          <button
            id="group-trigger"
            type="button"
            class="group-trigger"
            [attr.aria-expanded]="groupDropdownOpen()"
            (click)="toggleGroupDropdown()"
          >
            <span>{{ form.controls.group.value || 'Pilih grup karyawan...' }}</span>
            <span aria-hidden="true">▾</span>
          </button>

          @if (groupDropdownOpen()) {
            <div class="group-dropdown">
              <input
                type="search"
                class="group-search"
                placeholder="Cari grup... (10 grup tersedia)"
                [value]="groupSearch()"
                (input)="onGroupSearch($event)"
              />
              <ul class="group-options" role="listbox">
                @for (g of filteredGroups(); track g) {
                  <li>
                    <button
                      type="button"
                      class="group-option"
                      [class.selected]="form.controls.group.value === g"
                      (click)="selectGroup(g)"
                    >
                      {{ g }}
                    </button>
                  </li>
                } @empty {
                  <li class="group-empty">Grup tidak ditemukan.</li>
                }
              </ul>
            </div>
          }

          @if (isInvalid('group')) {
            <span class="field-error">Grup wajib dipilih.</span>
          }
        </div>

        <div class="form-actions">
          <a routerLink="/employees" class="btn-secondary">Cancel</a>
          <button type="submit" class="btn-primary">Save Employee</button>
        </div>
      </form>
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

    .page-head {
      margin-bottom: 20px;
    }

    h1 {
      font-size: 28px;
      font-weight: 600;
      margin-bottom: 4px;
    }

    .mandatory-note {
      font-size: 14px;
      color: var(--color-text-secondary);
      margin: 0;
    }

    .form-card {
      background-color: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      padding: 28px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px 20px;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .group-field {
      margin-top: 18px;
      position: relative;
    }

    label {
      font-size: 13px;
      font-weight: 500;
      color: var(--color-text);
    }

    input,
    select,
    .group-trigger {
      height: 40px;
      padding: 0 12px;
      border: 1px solid var(--color-border-input);
      border-radius: var(--radius-default);
      background-color: var(--color-surface);
      color: var(--color-text);
      font-size: 14px;
    }

    .group-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      text-align: left;
    }

    .group-dropdown {
      border: 1px solid var(--color-primary);
      border-radius: var(--radius-default);
      background-color: var(--color-surface);
      padding: 10px;
      margin-top: 4px;
    }

    .group-search {
      width: 100%;
      height: 36px;
      margin-bottom: 8px;
      background-color: var(--color-bg);
      border: 1px solid var(--color-border-input);
    }

    .group-options {
      list-style: none;
      margin: 0;
      padding: 0;
      max-height: 180px;
      overflow-y: auto;
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 4px;
    }

    .group-option {
      width: 100%;
      text-align: left;
      padding: 8px 10px;
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--color-text);
      font-size: 13px;
      cursor: pointer;
    }

    .group-option:hover,
    .group-option.selected {
      background-color: var(--color-primary-subtle);
      color: var(--color-primary);
      font-weight: 600;
    }

    .group-empty {
      padding: 8px 10px;
      font-size: 13px;
      color: var(--color-text-secondary);
    }

    .field-error {
      font-size: 12px;
      color: var(--color-danger);
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 28px;
      padding-top: 20px;
      border-top: 1px solid var(--color-border);
    }

    .btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 40px;
      padding: 0 18px;
      border-radius: var(--radius-default);
      border: 1px solid var(--color-border-strong);
      background-color: var(--color-surface);
      color: var(--color-text);
      font-size: 14px;
      font-weight: 500;
    }

    .btn-secondary:hover {
      background-color: var(--color-surface-secondary);
    }

    @media (max-width: 768px) {
      .page-container {
        padding: 20px 16px 40px;
      }

      .form-grid,
      .group-options {
        grid-template-columns: 1fr;
      }

      .form-card {
        padding: 20px;
      }

      input,
      select,
      .group-trigger,
      .btn-secondary,
      .btn-primary {
        height: 44px;
      }

      .form-actions {
        flex-direction: column-reverse;
      }
    }
  `,
})
export class AddEmployeeComponent {
  private readonly fb = inject(FormBuilder);
  private readonly employeeService = inject(EmployeeService);
  private readonly router = inject(Router);

  readonly statuses = EMPLOYEE_STATUSES;
  readonly maxDate = new Date().toISOString().slice(0, 10);

  readonly groupDropdownOpen = signal(false);
  readonly groupSearch = signal('');

  readonly filteredGroups = computed(() => {
    const q = this.groupSearch().trim().toLowerCase();
    return q
      ? EMPLOYEE_GROUPS.filter((g) => g.toLowerCase().includes(q))
      : EMPLOYEE_GROUPS;
  });

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    birthDate: ['', [Validators.required, maxTodayValidator]],
    basicSalary: ['', [Validators.required, salaryPositiveValidator]],
    status: ['', Validators.required],
    group: ['', Validators.required],
    description: ['', Validators.required],
  });

  isInvalid(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.touched && control.invalid;
  }

  toggleGroupDropdown(): void {
    this.groupDropdownOpen.update((open) => !open);
  }

  onGroupSearch(event: Event): void {
    this.groupSearch.set((event.target as HTMLInputElement).value);
  }

  selectGroup(group: string): void {
    this.form.controls.group.setValue(group);
    this.form.controls.group.markAsTouched();
    this.groupDropdownOpen.set(false);
  }

  onSalaryInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');
    const formatted = digits
      ? new Intl.NumberFormat('id-ID').format(Number(digits))
      : '';
    this.form.controls.basicSalary.setValue(formatted, { emitEvent: false });
    input.value = formatted;
  }

  onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const numericSalary = Number(String(raw.basicSalary).replace(/\D/g, ''));
    const newEmployee: Employee = {
      ...raw,
      basicSalary: numericSalary,
      status: raw.status as Employee['status'],
    };

    this.employeeService.addEmployee(newEmployee);
    this.router.navigate(['/employees']);
  }
}
