# HRMS — MERN Stack

Human Resource Management System built with **MongoDB, Express, React, Node.js**.

## Roles
- **Administrator** — manage system users, permissions, security
- **HR Manager** — employees, departments, attendance, leave, payroll, performance, reports
- **Employee** — view profile, apply for leave, check-in/out, view salary & performance

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI`)

### 2. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed     # seeds demo users, departments, employees, leave, payroll
npm run dev      # starts API on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev      # starts UI on http://localhost:5173
```

Open http://localhost:5173

## Demo Accounts (after seeding)
| Role  | Email | Password |
|-------|-------|----------|
| Admin | admin@hrms.com | admin123 |
| HR    | hr@hrms.com    | hr123    |
| Employee | john@hrms.com | emp123 |
| Employee | jane@hrms.com | emp123 |

## Features
- JWT auth + role-based middleware
- Employees CRUD with profile photo upload (multer)
- Departments CRUD with employee assignment
- Attendance check-in/out, late-arrival tracking
- Leave requests (Annual / Sick / Maternity / Emergency) — approve/reject flow
- Payroll: basic salary, overtime, allowances, tax deductions, bonuses → payslip
- Performance reviews with comments
- Reports (Employees / Attendance / Payroll / Leave) — printable + PDF download (pdfkit)
- User & permission management (Admin)

## Tech
- Backend: Express, Mongoose, JWT, bcryptjs, multer, pdfkit
- Frontend: React 18 + Vite, React Router, Axios, Tailwind via CDN (zero-config)
