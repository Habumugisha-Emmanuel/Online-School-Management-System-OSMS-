import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Attendance() {
  const { user } = useAuth();
  const isHR = user.role === 'admin' || user.role === 'hr';
  const [myList, setMyList] = useState([]);
  const [all, setAll] = useState([]);
  const [filter, setFilter] = useState({ date:'', late:false });

  const load = async () => {
    if (user.employee) setMyList((await api.get('/attendance/me')).data);
    if (isHR) {
      const params = new URLSearchParams();
      if (filter.date) params.set('date', filter.date);
      if (filter.late) params.set('late', 'true');
      setAll((await api.get('/attendance?' + params)).data);
    }
  };
  useEffect(() => { load(); }, [filter.date, filter.late]);

  const checkIn = async () => { await api.post('/attendance/check-in'); load(); };
  const checkOut = async () => { await api.post('/attendance/check-out'); load(); };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Attendance</h1>

      {user.employee && (
        <div className="bg-white p-4 rounded-xl border mb-6 flex gap-2">
          <button onClick={checkIn} className="bg-emerald-600 text-white px-4 py-2 rounded">Check In</button>
          <button onClick={checkOut} className="bg-amber-600 text-white px-4 py-2 rounded">Check Out</button>
        </div>
      )}

      {user.employee && (
        <div className="mb-6">
          <h2 className="font-semibold mb-2">My Attendance</h2>
          <div className="bg-white rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-100"><tr>
                <th className="p-3 text-left">Date</th><th className="p-3">In</th>
                <th className="p-3">Out</th><th className="p-3">Status</th></tr></thead>
              <tbody>{myList.map(a=>(
                <tr key={a._id} className="border-t">
                  <td className="p-3">{a.date}</td>
                  <td className="p-3 text-center">{a.checkIn?new Date(a.checkIn).toLocaleTimeString():'-'}</td>
                  <td className="p-3 text-center">{a.checkOut?new Date(a.checkOut).toLocaleTimeString():'-'}</td>
                  <td className="p-3 text-center"><span className={`px-2 py-0.5 rounded text-xs ${a.late?'bg-amber-100 text-amber-700':'bg-emerald-100 text-emerald-700'}`}>{a.status}</span></td>
                </tr>))}</tbody>
            </table>
          </div>
        </div>
      )}

      {isHR && (
        <div>
          <h2 className="font-semibold mb-2">All Attendance</h2>
          <div className="flex gap-2 mb-3">
            <input type="date" className="border rounded px-3 py-1.5" value={filter.date} onChange={e=>setFilter({...filter, date:e.target.value})}/>
            <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={filter.late} onChange={e=>setFilter({...filter, late:e.target.checked})}/> Late only</label>
          </div>
          <div className="bg-white rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-slate-100"><tr>
                <th className="p-3 text-left">Date</th><th className="p-3 text-left">Employee</th>
                <th className="p-3">In</th><th className="p-3">Out</th><th className="p-3">Status</th></tr></thead>
              <tbody>{all.map(a=>(
                <tr key={a._id} className="border-t">
                  <td className="p-3">{a.date}</td>
                  <td className="p-3">{a.employee?.fullName}</td>
                  <td className="p-3 text-center">{a.checkIn?new Date(a.checkIn).toLocaleTimeString():'-'}</td>
                  <td className="p-3 text-center">{a.checkOut?new Date(a.checkOut).toLocaleTimeString():'-'}</td>
                  <td className="p-3 text-center"><span className={`px-2 py-0.5 rounded text-xs ${a.late?'bg-amber-100 text-amber-700':'bg-emerald-100 text-emerald-700'}`}>{a.status}</span></td>
                </tr>))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
