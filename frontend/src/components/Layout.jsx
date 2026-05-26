import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const cls = ({ isActive }) =>
  `block px-4 py-2 rounded-lg text-sm ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-200'}`;

export default function Layout() {
  const { user, logout } = useAuth();
  const isHR = user.role === 'admin' || user.role === 'hr';
  const isAdmin = user.role === 'admin';

  return (
    <div className="min-h-screen flex">
      <aside className="w-60 bg-white border-r p-4 no-print">
        <h1 className="text-xl font-bold mb-6 text-indigo-700">HRMS</h1>
        <nav className="space-y-1">
          <NavLink to="/" end className={cls}>Dashboard</NavLink>
          <NavLink to="/profile" className={cls}>My Profile</NavLink>
          <NavLink to="/attendance" className={cls}>Attendance</NavLink>
          <NavLink to="/leaves" className={cls}>Leaves</NavLink>
          <NavLink to="/payroll" className={cls}>Payroll</NavLink>
          <NavLink to="/performance" className={cls}>Performance</NavLink>
          {isHR && <>
            <div className="pt-3 text-xs uppercase text-slate-400 px-4">Manage</div>
            <NavLink to="/employees" className={cls}>Employees</NavLink>
            <NavLink to="/departments" className={cls}>Departments</NavLink>
            <NavLink to="/reports" className={cls}>Reports</NavLink>
          </>}
          {isAdmin && <NavLink to="/users" className={cls}>Users</NavLink>}
        </nav>
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b px-6 py-3 flex justify-between items-center no-print">
          <div className="text-sm text-slate-600">Welcome, <span className="font-medium">{user.name}</span> <span className="text-xs px-2 py-0.5 rounded bg-slate-100 ml-2">{user.role}</span></div>
          <button onClick={logout} className="text-sm text-red-600 hover:underline">Logout</button>
        </header>
        <div className="p-6 flex-1"><Outlet /></div>
      </main>
    </div>
  );
}
