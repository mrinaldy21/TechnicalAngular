export interface Employee {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string; // ISO datetime string
  basicSalary: number;
  status: 'Active' | 'Probation' | 'Contract' | 'Leave';
  group: string;
  description: string; // ISO datetime string
}

export const EMPLOYEE_GROUPS: string[] = [
  'Engineering',
  'Product Design',
  'Finance & Ops',
  'People & HR',
  'Marketing',
  'Data & Analytics',
  'Customer Success',
  'Legal & Compliance',
  'Supply Chain',
  'Quality Assurance',
];

export const EMPLOYEE_STATUSES: Employee['status'][] = [
  'Active',
  'Probation',
  'Contract',
  'Leave',
];
