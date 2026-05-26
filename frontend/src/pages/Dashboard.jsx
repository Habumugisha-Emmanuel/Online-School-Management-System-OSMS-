import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function Card({ label, value, color = 'bg-indigo-100 text-indigo-700' }) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border">
      <div className={`inline-block text-xs px-2 py-0.5 rounded ${color}`}>{label}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ employees: 0, departments: 0, pendingLeaves: 0, payroll: 0 });

  useEffect(() => {
    if (user.role === 'employee') return;
    (async () => {
      const [e, d, l, p] = await Promise.all([
        api.get('/employees'), api.get('/departments'),
        api.get('/leaves'), api.get('/payroll'),
      ]);
      setStats({
        employees: e.data.length, departments: d.data.length,
        pendingLeaves: l.data.filter(x => x.status === 'Pending').length,
        payroll: p.data.length,
      });
    })();
  }, [user]);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      {user.role === 'employee' ? (
        <div className="bg-white rounded-xl p-6 border">
          <p>Welcome to your HRMS workspace. Use the menu to check in, request leave, and view your payslips.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card label="Employees" value={stats.employees} />
          <Card label="Departments" value={stats.departments} color="bg-emerald-100 text-emerald-700" />
          <Card label="Pending Leaves" value={stats.pendingLeaves} color="bg-amber-100 text-amber-700" />
          <Card label="Payroll Records" value={stats.payroll} color="bg-purple-100 text-purple-700" />
        </div>
      )}
    </div>
  );
}
