require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Department = require('./models/Department');
const Employee = require('./models/Employee');
const Attendance = require('./models/Attendance');
const Leave = require('./models/Leave');
const Payroll = require('./models/Payroll');
const Performance = require('./models/Performance');

(async () => {
  await connectDB();
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany(), Department.deleteMany(), Employee.deleteMany(),
    Attendance.deleteMany(), Leave.deleteMany(), Payroll.deleteMany(), Performance.deleteMany(),
  ]);

  console.log('Seeding departments...');
  const [it, fin, hr, mkt] = await Department.create([
    { name: 'IT', description: 'Information Technology' },
    { name: 'Finance', description: 'Finance & Accounting' },
    { name: 'Human Resources', description: 'People & Culture' },
    { name: 'Marketing', description: 'Brand & Growth' },
  ]);

  console.log('Seeding employees...');
  const [john, jane, alice, bob] = await Employee.create([
    { fullName: 'John Doe', gender: 'Male', dateOfBirth: '1992-04-12', email: 'john@hrms.com',
      phoneNumber: '+250788000001', address: 'Kigali', position: 'Software Engineer',
      department: it._id, salary: 1500, joiningDate: '2022-01-15' },
    { fullName: 'Jane Smith', gender: 'Female', dateOfBirth: '1995-08-22', email: 'jane@hrms.com',
      phoneNumber: '+250788000002', address: 'Kigali', position: 'Accountant',
      department: fin._id, salary: 1200, joiningDate: '2023-03-01' },
    { fullName: 'Alice Uwase', gender: 'Female', dateOfBirth: '1990-02-10', email: 'alice@hrms.com',
      phoneNumber: '+250788000003', address: 'Kigali', position: 'HR Specialist',
      department: hr._id, salary: 1300, joiningDate: '2021-06-10' },
    { fullName: 'Bob Mugisha', gender: 'Male', dateOfBirth: '1988-11-05', email: 'bob@hrms.com',
      phoneNumber: '+250788000004', address: 'Kigali', position: 'Marketing Lead',
      department: mkt._id, salary: 1400, joiningDate: '2020-09-20' },
  ]);

  console.log('Seeding users...');
  await User.create([
    { name: 'System Admin', email: 'admin@hrms.com', password: 'admin123', role: 'admin',
      permissions: ['*'] },
    { name: 'HR Manager', email: 'hr@hrms.com', password: 'hr123', role: 'hr',
      employee: alice._id, permissions: ['manage_employees', 'manage_payroll', 'manage_leaves'] },
    { name: 'John Doe', email: 'john@hrms.com', password: 'emp123', role: 'employee', employee: john._id },
    { name: 'Jane Smith', email: 'jane@hrms.com', password: 'emp123', role: 'employee', employee: jane._id },
  ]);

  console.log('Seeding attendance (last 5 days)...');
  const today = new Date();
  for (let i = 0; i < 5; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    for (const emp of [john, jane, alice, bob]) {
      const isLate = Math.random() < 0.2;
      const inH = isLate ? 9 : 8; const inM = isLate ? 25 : 50;
      await Attendance.create({
        employee: emp._id, date: dateStr,
        checkIn: new Date(d.setHours(inH, inM, 0, 0)),
        checkOut: new Date(new Date(d).setHours(17, 30, 0, 0)),
        late: isLate, status: isLate ? 'Late' : 'Present',
      });
    }
  }

  console.log('Seeding leaves...');
  await Leave.create([
    { employee: john._id, type: 'Annual', startDate: '2025-02-10', endDate: '2025-02-14',
      reason: 'Family trip', status: 'Approved' },
    { employee: jane._id, type: 'Sick', startDate: '2025-03-01', endDate: '2025-03-02',
      reason: 'Flu', status: 'Pending' },
    { employee: bob._id, type: 'Emergency', startDate: '2025-03-05', endDate: '2025-03-06',
      reason: 'Family emergency', status: 'Rejected', reviewNote: 'Insufficient notice' },
  ]);

  console.log('Seeding payroll (current month)...');
  const month = new Date().toISOString().slice(0, 7);
  for (const emp of [john, jane, alice, bob]) {
    const basic = emp.salary;
    await Payroll.create({
      employee: emp._id, month, basicSalary: basic,
      overtime: 50, allowances: 100, bonuses: 0,
      taxDeductions: Math.round(basic * 0.1), otherDeductions: 0,
    });
  }

  console.log('Seeding performance...');
  await Performance.create([
    { employee: john._id, period: '2024-Q4', rating: 4, comments: 'Strong delivery, mentors juniors.' },
    { employee: jane._id, period: '2024-Q4', rating: 5, comments: 'Exceptional accuracy in reporting.' },
    { employee: bob._id, period: '2024-Q4', rating: 3, comments: 'Meets expectations, needs more initiative.' },
  ]);

  console.log('\n✅ Seed complete.\nLogin with:');
  console.log('  admin@hrms.com / admin123');
  console.log('  hr@hrms.com    / hr123');
  console.log('  john@hrms.com  / emp123');
  console.log('  jane@hrms.com  / emp123');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
