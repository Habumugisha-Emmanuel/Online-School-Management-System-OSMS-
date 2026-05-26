import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const TYPES = ['Annual', 'Sick', 'Maternity', 'Emergency'];
const STATUS = { Pending:'bg-amber-100 text-amber-700', Approved:'bg-emerald-100 text-emerald-700', Rejected:'bg-red-100 text-red-700' };

export default function Leaves() {
  const { user } = useAuth();
  const isHR = user.role === 'admin' || user.role === 'hr';
  const [mine, setMine] = useState([]);
  const [all, setAll] = useState([]);
  const [form, setForm] = useState({ type:'Annual', startDate:'', endDate:'', reason:'' });

  const load = async () => {
    if (user.employee) setMine((await api.get('/leaves/me')).data);
    if (isHR) setAll((await api.get('/leaves')).data);
  };
  useEffect(() => { load(); }, []);

  const apply = async (e) => {
    e.preventDefault();
    await api.post('/leaves', form);
    setForm({ type:'Annual', startDate:'', endDate:'', reason:'' });
    load();
  };

  const decide = async (id, status) => {
    const note = status === 'Rejected' ? prompt('Reason for rejection?') || '' : '';
    await api.put(`/leaves/${id}/status`, { status, reviewNote: note });
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Leaves</h1>

      {user.employee && (
        <>
          <form onSubmit={apply} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-4 gap-2">
            <select className="border rounded px-2 py-2" value={form.type} onChange={e=>setForm({...form, type:e.target.value})}>
              {TYPES.map(t=> <option key={t}>{t}</option>)}
            </select>
            <input required type="date" className="border rounded px-2 py-2" value={form.startDate} onChange={e=>setForm({...form, startDate:e.target.value})}/>
            <input required type="date" className="border rounded px-2 py-2" value={form.endDate} onChange={e=>setForm({...form, endDate:e.target.value})}/>
            <button className="bg-indigo-600 text-white rounded">Apply</button>
            <input placeholder="Reason" className="border rounded px-2 py-2 col-span-4" value={form.reason} onChange={e=>setForm({...form, reason:e.target.value})}/>
          </form>

          <h2 className="font-semibold mb-2">My Leave History</h2>
          <div className="bg-white rounded-xl border mb-6">
            <table className="w-full text-sm">
              <thead className="bg-slate-100"><tr>
                <th className="p-3 text-left">Type</th><th className="p-3">From</th>
                <th className="p-3">To</th><th className="p-3 text-left">Reason</th><th className="p-3">Status</th></tr></thead>
              <tbody>{mine.map(l=>(
                <tr key={l._id} className="border-t">
                  <td className="p-3">{l.type}</td>
                  <td className="p-3 text-center">{new Date(l.startDate).toLocaleDateString()}</td>
                  <td className="p-3 text-center">{new Date(l.endDate).toLocaleDateString()}</td>
                  <td className="p-3">{l.reason}</td>
                  <td className="p-3 text-center"><span className={`px-2 py-0.5 rounded text-xs ${STATUS[l.status]}`}>{l.status}</span></td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}

      {isHR && (
        <>
          <h2 className="font-semibold mb-2">All Leave Requests</h2>
          <div className="bg-white rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-100"><tr>
                <th className="p-3 text-left">Employee</th><th className="p-3">Type</th>
                <th className="p-3">From</th><th className="p-3">To</th>
                <th className="p-3 text-left">Reason</th><th className="p-3">Status</th><th></th></tr></thead>
              <tbody>{all.map(l=>(
                <tr key={l._id} className="border-t">
                  <td className="p-3">{l.employee?.fullName}</td>
                  <td className="p-3 text-center">{l.type}</td>
                  <td className="p-3 text-center">{new Date(l.startDate).toLocaleDateString()}</td>
                  <td className="p-3 text-center">{new Date(l.endDate).toLocaleDateString()}</td>
                  <td className="p-3">{l.reason}</td>
                  <td className="p-3 text-center"><span className={`px-2 py-0.5 rounded text-xs ${STATUS[l.status]}`}>{l.status}</span></td>
                  <td className="p-3 text-right">
                    {l.status === 'Pending' && <>
                      <button onClick={()=>decide(l._id, 'Approved')} className="text-emerald-600 text-xs mr-2">Approve</button>
                      <button onClick={()=>decide(l._id, 'Rejected')} className="text-red-600 text-xs">Reject</button>
                    </>}
                  </td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
