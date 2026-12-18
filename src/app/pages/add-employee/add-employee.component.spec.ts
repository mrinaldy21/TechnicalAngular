import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AddEmployeeComponent } from './add-employee.component';
import { EmployeeService } from '../../services/employee.service';

describe('AddEmployeeComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddEmployeeComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should clear group required error when a valid group is selected', () => {
    const fixture = TestBed.createComponent(AddEmployeeComponent);
    const component = fixture.componentInstance;
    component.form.controls.group.markAsTouched();
    expect(component.form.controls.group.hasError('required')).toBe(true);

    component.selectGroup('Engineering');
    expect(component.form.controls.group.value).toBe('Engineering');
    expect(component.form.controls.group.hasError('required')).toBe(false);
  });

  it('should not submit when form is invalid', () => {
    const fixture = TestBed.createComponent(AddEmployeeComponent);
    const component = fixture.componentInstance;
    const service = TestBed.inject(EmployeeService);
    const initialCount = service.totalItems();

    component.onSubmit();
    expect(component.form.invalid).toBe(true);
    expect(service.totalItems()).toBe(initialCount);
  });

  it('should add employee and navigate when all 9 fields are valid', () => {
    const fixture = TestBed.createComponent(AddEmployeeComponent);
    const component = fixture.componentInstance;
    const service = TestBed.inject(EmployeeService);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const initialCount = service.totalItems();

    component.form.setValue({
      username: 'test.unit',
      firstName: 'Test',
      lastName: 'Unit',
      email: 'test.unit@karyakala.id',
      birthDate: '1995-05-10T09:00',
      basicSalary: '12.000.000',
      status: 'Active',
      group: 'Engineering',
      description: '2026-12-17T10:00',
    });

    component.onSubmit();
    expect(component.form.valid).toBe(true);
    expect(service.totalItems()).toBe(initialCount + 1);
    expect(navSpy).toHaveBeenCalledWith(['/employees']);
  });
});
