import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Performance() {
  const { user } = useAuth();
  const isHR = user.role === 'admin' || user.role === 'hr';
  const [list, setList] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employee:'', period:'', rating:3, comments:'' });

  const load = async () => {
    if (isHR) {
      setList((await api.get('/performance')).data);
      setEmployees((await api.get('/employees')).data);
    } else setList((await api.get('/performance/me')).data);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api.post('/performance', { ...form, rating: +form.rating });
    setForm({ employee:'', period:'', rating:3, comments:'' });
    load();
  };

  const printReport = () => window.print();

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Performance</h1>
        <button onClick={printReport} className="text-sm border px-3 py-1.5 rounded no-print">🖨 Print</button>
      </div>

      {isHR && (
        <form onSubmit={submit} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-4 gap-2 no-print">
          <select required className="border rounded px-2 py-2" value={form.employee} onChange={e=>setForm({...form, employee:e.target.value})}>
            <option value="">-- Employee --</option>
            {employees.map(e=> <option key={e._id} value={e._id}>{e.fullName}</option>)}
          </select>
          <input required placeholder="Period (e.g. 2025-Q1)" className="border rounded px-2 py-2" value={form.period} onChange={e=>setForm({...form, period:e.target.value})}/>
          <select className="border rounded px-2 py-2" value={form.rating} onChange={e=>setForm({...form, rating:e.target.value})}>
            {[1,2,3,4,5].map(n=> <option key={n} value={n}>{n} ★</option>)}
          </select>
          <button className="bg-indigo-600 text-white rounded">Add</button>
          <textarea placeholder="Comments" className="border rounded px-2 py-2 col-span-4" rows="2" value={form.comments} onChange={e=>setForm({...form, comments:e.target.value})}/>
        </form>
      )}

      <div className="bg-white rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr>
            {isHR && <th className="p-3 text-left">Employee</th>}
            <th className="p-3">Period</th><th className="p-3">Rating</th>
            <th className="p-3 text-left">Comments</th></tr></thead>
          <tbody>{list.map(p=>(
            <tr key={p._id} className="border-t">
              {isHR && <td className="p-3">{p.employee?.fullName}</td>}
              <td className="p-3 text-center">{p.period}</td>
              <td className="p-3 text-center">{'★'.repeat(p.rating)}</td>
              <td className="p-3">{p.comments}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
