import { Injectable, computed, signal } from '@angular/core';
import { EMPLOYEE_GROUPS, EMPLOYEE_STATUSES, Employee } from '../models/employee.model';

export type SortField = 'username' | 'firstName' | 'group' | 'basicSalary';
export type SortDirection = 'asc' | 'desc';

export interface NotificationState {
  type: 'edit' | 'delete';
  message: string;
}

const MALE_FIRST_NAMES = [
  'Adi', 'Agus', 'Andi', 'Arif', 'Bagus', 'Bayu', 'Budi', 'Dimas', 'Dwi', 'Eko',
  'Fajar', 'Hendra', 'Ilham', 'Joko', 'Lukman', 'Nugroho', 'Raka', 'Rizky', 'Taufik', 'Wahyu', 'Zaki',
];

const MALE_LAST_NAMES = [
  'Pratama', 'Wijaya', 'Santoso', 'Saputra', 'Hidayat', 'Nugraha', 'Wibowo',
  'Setiawan', 'Kurniawan', 'Utomo', 'Susanto', 'Mahendra', 'Hakim', 'Siregar', 'Rahman',
];

const FEMALE_FIRST_NAMES = [
  'Ayu', 'Citra', 'Dewi', 'Dian', 'Eka', 'Gita', 'Indah', 'Kartika', 'Maya', 'Nadia',
  'Putri', 'Ratna', 'Sari', 'Siti', 'Tari', 'Utami', 'Vina', 'Wulan', 'Yani', 'Zahra',
];

const FEMALE_LAST_NAMES = [
  'Kusuma', 'Lestari', 'Rahmawati', 'Permata', 'Purnama', 'Handayani', 'Pratiwi',
  'Maharani', 'Anggraini', 'Puspita', 'Sari', 'Wulandari', 'Melati', 'Safitri', 'Pertiwi',
];

function generateDummyEmployees(count = 105): Employee[] {
  const list: Employee[] = [];
  for (let i = 0; i < count; i++) {
    const isFemale = i % 2 === 1;
    const idx = Math.floor(i / 2);
    const firstPool = isFemale ? FEMALE_FIRST_NAMES : MALE_FIRST_NAMES;
    const lastPool = isFemale ? FEMALE_LAST_NAMES : MALE_LAST_NAMES;

    const firstName = firstPool[idx % firstPool.length];
    const lastName = lastPool[(idx + Math.floor(idx / firstPool.length)) % lastPool.length];
    const username = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
    const email = `${username}@karyakala.id`;
    const group = EMPLOYEE_GROUPS[i % EMPLOYEE_GROUPS.length];
    const status = EMPLOYEE_STATUSES[i % EMPLOYEE_STATUSES.length];
    const year = 1986 + (i % 15);
    const month = String((i % 12) + 1).padStart(2, '0');
    const day = String(((i * 3) % 28) + 1).padStart(2, '0');
    const birthDate = `${year}-${month}-${day}T09:00`;
    const basicSalary = 6500000 + ((i * 750000) % 14000000);
    const descDay = String(((i * 5) % 28) + 1).padStart(2, '0');
    const description = `2026-11-${descDay}T10:30`;

    list.push({
      username,
      firstName,
      lastName,
      email,
      birthDate,
      basicSalary,
      status,
      group,
      description,
    });
  }
  return list;
}

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly _employees = signal<Employee[]>(generateDummyEmployees(105));

  // Preserved search/filter/sort/paging state
  readonly searchQuery = signal<string>('');
  readonly selectedGroup = signal<string>('');
  readonly sortField = signal<SortField>('firstName');
  readonly sortDirection = signal<SortDirection>('asc');
  readonly pageSize = signal<number>(10);
  readonly currentPage = signal<number>(1);
  readonly notification = signal<NotificationState | null>(null);

  readonly filteredEmployees = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const group = this.selectedGroup();
    const field = this.sortField();
    const dir = this.sortDirection();

    // AND rule: both searchQuery AND selectedGroup must match
    const filtered = this._employees().filter((emp) => {
      const matchesQuery =
        !query ||
        emp.username.toLowerCase().includes(query) ||
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query);

      const matchesGroup = !group || emp.group === group;
      return matchesQuery && matchesGroup;
    });

    return [...filtered].sort((a, b) => {
      const valA = a[field];
      const valB = b[field];
      let cmp = 0;
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB;
      } else {
        cmp = String(valA).localeCompare(String(valB));
      }
      return dir === 'asc' ? cmp : -cmp;
    });
  });

  readonly totalItems = computed(() => this.filteredEmployees().length);
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / this.pageSize()))
  );

  readonly pagedEmployees = computed(() => {
    const page = Math.min(this.currentPage(), this.totalPages());
    const size = this.pageSize();
    const start = (page - 1) * size;
    return this.filteredEmployees().slice(start, start + size);
  });

  getByUsername(username: string): Employee | undefined {
    return this._employees().find((e) => e.username === username);
  }

  addEmployee(employee: Employee): void {
    this._employees.update((list) => [employee, ...list]);
  }

  triggerEditNotification(employee: Employee): void {
    this.notification.set({
      type: 'edit',
      message: `Edit: Data karyawan "${employee.firstName} ${employee.lastName}" siap diperbarui.`,
    });
  }

  triggerDeleteNotification(employee: Employee): void {
    this.notification.set({
      type: 'delete',
      message: `Delete: Karyawan "${employee.firstName} ${employee.lastName}" telah dihapus dari daftar.`,
    });
  }

  clearNotification(): void {
    this.notification.set(null);
  }

  toggleSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDirection.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
    this.currentPage.set(1);
  }

  setSearchQuery(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  setSelectedGroup(group: string): void {
    this.selectedGroup.set(group);
    this.currentPage.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  setPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(clamped);
  }
}
