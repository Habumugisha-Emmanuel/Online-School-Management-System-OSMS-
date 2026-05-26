import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hrms.com');
  const [password, setPassword] = useState('admin123');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try { await login(email, password); navigate('/'); }
    catch (e) { setErr(e.response?.data?.message || 'Login failed'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-700">
      <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-2xl w-96">
        <h1 className="text-2xl font-bold mb-1">HRMS</h1>
        <p className="text-sm text-slate-500 mb-6">Sign in to continue</p>
        {err && <div className="bg-red-50 text-red-700 text-sm p-2 rounded mb-3">{err}</div>}
        <label className="text-sm font-medium">Email</label>
        <input className="w-full border rounded-lg px-3 py-2 mb-3 mt-1" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="text-sm font-medium">Password</label>
        <input type="password" className="w-full border rounded-lg px-3 py-2 mb-4 mt-1" value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700">Login</button>
        <div className="text-xs text-slate-500 mt-4 space-y-1">
          <div>admin@hrms.com / admin123</div>
          <div>hr@hrms.com / hr123</div>
          <div>john@hrms.com / emp123</div>
        </div>
      </form>
    </div>
  );
}
