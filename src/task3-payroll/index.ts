import {
  Department,
  Employee,
  EmployeeType,
  Payroll,
  Repository,
  formatEgp,
} from "./payroll";

const repo = new Repository<Employee>();

repo.add(
  Employee.create({
    type: EmployeeType.FullTime,
    id: 1,
    name: "Mona",
    department: Department.Engineering,
    monthlySalary: 28_000,
    bonus: 2_000,
  })
);

repo.add(
  Employee.create({
    type: EmployeeType.PartTime,
    id: 2,
    name: "Karim",
    department: Department.Sales,
    hoursWorked: 140,
    hourlyRate: 62,
  })
);

repo.add(
  Employee.create({
    type: EmployeeType.Contractor,
    id: 3,
    name: "Youssef",
    department: Department.Engineering,
    projectFee: 40_000,
  })
);

repo.add(
  Employee.create({
    type: EmployeeType.Contractor,
    id: 4,
    name: "Nour",
    department: Department.Engineering,
    projectFee: 22_000,
  })
);

repo.add(
  Employee.create({
    type: EmployeeType.FullTime,
    id: 5,
    name: "Salma",
    department: Department.HR,
    monthlySalary: 20_000,
  })
);

repo.add(
  Employee.create({
    type: EmployeeType.PartTime,
    id: 6,
    name: "Tarek",
    department: Department.Sales,
    hoursWorked: 120,
    hourlyRate: 100,
  })
);

repo.add(
  Employee.create({
    type: EmployeeType.Contractor,
    id: 7,
    name: "Omar",
    department: Department.Operations,
    projectFee: 14_350,
  })
);

// Polymorphic loop — no if/switch on type
for (const employee of repo.getAll()) {
  console.log(employee.toReport());
}

const payroll = new Payroll(repo);

console.log(`Total payroll: ${formatEgp(payroll.totalPayroll())}`);

const deptSummary = Array.from(payroll.payrollByDepartment().entries())
  .map(([dept, amount]) => `${dept}: ${amount.toLocaleString("en-US")}`)
  .join(" · ");
console.log(deptSummary);

const top = payroll.highestPaid();
console.log(`Highest paid: ${top.name} (${formatEgp(top.calculatePay())})`);

// Verify overloaded find() and filter()
const byId = repo.find(3);
const byName = repo.find((e) => e.name === "Mona");
const engineering = repo.filter((e) => e.department === Department.Engineering);
console.log(`find(3): ${byId?.name}`);
console.log(`find(Mona): ${byName?.name}`);
console.log(`Engineering count: ${engineering.length}`);
