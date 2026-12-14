export enum Department {
  Engineering = "Engineering",
  HR = "HR",
  Sales = "Sales",
  Operations = "Operations",
}

export enum EmployeeType {
  FullTime = "FULL_TIME",
  PartTime = "PART_TIME",
  Contractor = "CONTRACTOR",
}

export interface Entity {
  readonly id: number;
}

export interface Payable {
  calculatePay(): number;
}

export interface Printable {
  toReport(): string;
}

export type EmployeeData =
  | {
      type: EmployeeType.FullTime;
      id: number;
      name: string;
      department: Department;
      monthlySalary: number;
      bonus?: number;
    }
  | {
      type: EmployeeType.PartTime;
      id: number;
      name: string;
      department: Department;
      hoursWorked: number;
      hourlyRate: number;
    }
  | {
      type: EmployeeType.Contractor;
      id: number;
      name: string;
      department: Department;
      projectFee: number;
    };

export function formatEgp(amount: number, decimals = 2): string {
  return `${amount.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} EGP`;
}

export abstract class Employee implements Entity, Payable, Printable {
  readonly id: number;
  public name: string;
  public department: Department;

  constructor(id: number, name: string, department: Department) {
    this.id = id;
    this.name = name;
    this.department = department;
  }

  abstract readonly type: EmployeeType;
  abstract calculatePay(): number;

  toReport(): string {
    return `${this.id} | ${this.name} | ${this.department} | ${formatEgp(this.calculatePay())}`;
  }

  static create(data: EmployeeData): Employee {
    switch (data.type) {
      case EmployeeType.FullTime:
        return new FullTimeEmployee(
          data.id,
          data.name,
          data.department,
          data.monthlySalary,
          data.bonus ?? 0
        );
      case EmployeeType.PartTime:
        return new PartTimeEmployee(
          data.id,
          data.name,
          data.department,
          data.hoursWorked,
          data.hourlyRate
        );
      case EmployeeType.Contractor:
        return new Contractor(
          data.id,
          data.name,
          data.department,
          data.projectFee
        );
    }
  }
}

export class FullTimeEmployee extends Employee {
  override readonly type = EmployeeType.FullTime;

  constructor(
    id: number,
    name: string,
    department: Department,
    private monthlySalary: number,
    private bonus = 0
  ) {
    super(id, name, department);
  }

  override calculatePay(): number {
    return (this.monthlySalary + this.bonus) * 0.9;
  }
}

export class PartTimeEmployee extends Employee {
  override readonly type = EmployeeType.PartTime;
  private static readonly REGULAR_HOURS_CAP = 120;
  private static readonly OVERTIME_MULTIPLIER = 1.5;

  constructor(
    id: number,
    name: string,
    department: Department,
    private hoursWorked: number,
    private hourlyRate: number
  ) {
    super(id, name, department);
  }

  override calculatePay(): number {
    const regularHours = Math.min(
      this.hoursWorked,
      PartTimeEmployee.REGULAR_HOURS_CAP
    );
    const overtimeHours = Math.max(
      0,
      this.hoursWorked - PartTimeEmployee.REGULAR_HOURS_CAP
    );
    return (
      regularHours * this.hourlyRate +
      overtimeHours * this.hourlyRate * PartTimeEmployee.OVERTIME_MULTIPLIER
    );
  }
}

export class Contractor extends Employee {
  override readonly type = EmployeeType.Contractor;

  constructor(
    id: number,
    name: string,
    department: Department,
    private projectFee: number
  ) {
    super(id, name, department);
  }

  override calculatePay(): number {
    return this.projectFee;
  }

  override toReport(): string {
    return `${super.toReport()} (external)`;
  }
}

export class Repository<T extends Entity> {
  private items: T[] = [];

  add(item: T): void {
    if (this.items.some((existing) => existing.id === item.id)) {
      throw new Error(`Entity with id ${item.id} already exists`);
    }
    this.items.push(item);
  }

  remove(id: number): boolean {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) {
      return false;
    }
    this.items.splice(index, 1);
    return true;
  }

  getAll(): T[] {
    return [...this.items];
  }

  filter(predicate: (item: T) => boolean): T[] {
    return this.items.filter(predicate);
  }

  find(id: number): T | undefined;
  find(predicate: (item: T) => boolean): T | undefined;
  find(idOrPredicate: number | ((item: T) => boolean)): T | undefined {
    if (typeof idOrPredicate === "number") {
      return this.items.find((item) => item.id === idOrPredicate);
    }
    return this.items.find(idOrPredicate);
  }
}

export class Payroll {
  constructor(private readonly repository: Repository<Employee>) {}

  totalPayroll(): number {
    let total = 0;
    for (const employee of this.repository.getAll()) {
      total += employee.calculatePay();
    }
    return total;
  }

  payrollByDepartment(): Map<Department, number> {
    const totals = new Map<Department, number>([
      [Department.Engineering, 0],
      [Department.HR, 0],
      [Department.Sales, 0],
      [Department.Operations, 0],
    ]);

    for (const employee of this.repository.getAll()) {
      const current = totals.get(employee.department) ?? 0;
      totals.set(employee.department, current + employee.calculatePay());
    }

    return totals;
  }

  highestPaid(): Employee {
    const employees = this.repository.getAll();
    let topEmployee: Employee | undefined;
    let topPay = -Infinity;

    for (const employee of employees) {
      const pay = employee.calculatePay();
      if (pay > topPay) {
        topPay = pay;
        topEmployee = employee;
      }
    }

    if (!topEmployee) {
      throw new Error("No employees in repository");
    }

    return topEmployee;
  }
}
