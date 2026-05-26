import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const monthNow = () => new Date().toISOString().slice(0,7);

export default function Payroll() {
  const { user } = useAuth();
  const isHR = user.role === 'admin' || user.role === 'hr';
  const [list, setList] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [month, setMonth] = useState(monthNow());
  const [form, setForm] = useState({ employee:'', month: monthNow(),
    basicSalary:0, overtime:0, allowances:0, bonuses:0, taxDeductions:0, otherDeductions:0 });

  const load = async () => {
    if (isHR) {
      setList((await api.get('/payroll?month=' + month)).data);
      setEmployees((await api.get('/employees')).data);
    } else {
      setList((await api.get('/payroll/me')).data);
    }
  };
  useEffect(() => { load(); }, [month]);

  const generate = async () => { await api.post(`/payroll/generate/${month}`); load(); };
  const pay = async (id) => { await api.put(`/payroll/${id}/pay`); load(); };
  const downloadSlip = async (id, m) => {
    const r = await api.get(`/payroll/${id}/payslip`, { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a'); a.href = url; a.download = `payslip-${m}.pdf`; a.click();
  };
  const submit = async (e) => {
    e.preventDefault();
    await api.post('/payroll', { ...form, basicSalary: +form.basicSalary, overtime:+form.overtime,
      allowances:+form.allowances, bonuses:+form.bonuses, taxDeductions:+form.taxDeductions,
      otherDeductions:+form.otherDeductions });
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Payroll</h1>

      <div className="flex gap-2 items-center mb-4">
        <label className="text-sm">Month:</label>
        <input type="month" className="border rounded px-2 py-1" value={month} onChange={e=>setMonth(e.target.value)}/>
        {isHR && <button onClick={generate} className="bg-indigo-600 text-white px-3 py-1.5 rounded text-sm">Auto-generate for month</button>}
      </div>

      {isHR && (
        <form onSubmit={submit} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-4 gap-2">
          <select required className="border rounded px-2 py-2 col-span-2" value={form.employee} onChange={e=>setForm({...form, employee:e.target.value})}>
            <option value="">-- Employee --</option>
            {employees.map(e=> <option key={e._id} value={e._id}>{e.fullName}</option>)}
          </select>
          <input type="month" className="border rounded px-2 py-2" value={form.month} onChange={e=>setForm({...form, month:e.target.value})}/>
          <button className="bg-indigo-600 text-white rounded">Save</button>
          {['basicSalary','overtime','allowances','bonuses','taxDeductions','otherDeductions'].map(k=>(
            <input key={k} type="number" placeholder={k} className="border rounded px-2 py-2" value={form[k]} onChange={e=>setForm({...form, [k]:e.target.value})}/>
          ))}
        </form>
      )}

      <div className="bg-white rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr>
            {isHR && <th className="p-3 text-left">Employee</th>}
            <th className="p-3">Month</th><th className="p-3 text-right">Basic</th>
            <th className="p-3 text-right">Net</th><th className="p-3">Status</th><th></th></tr></thead>
          <tbody>{list.map(p=>(
            <tr key={p._id} className="border-t">
              {isHR && <td className="p-3">{p.employee?.fullName}</td>}
              <td className="p-3 text-center">{p.month}</td>
              <td className="p-3 text-right">{p.basicSalary}</td>
              <td className="p-3 text-right font-semibold">{p.netSalary}</td>
              <td className="p-3 text-center">{p.paid ? <span className="text-emerald-600">Paid</span> : <span className="text-amber-600">Unpaid</span>}</td>
              <td className="p-3 text-right space-x-2">
                <button onClick={()=>downloadSlip(p._id, p.month)} className="text-indigo-600 text-xs">Payslip PDF</button>
                {isHR && !p.paid && <button onClick={()=>pay(p._id)} className="text-emerald-600 text-xs">Mark Paid</button>}
              </td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
