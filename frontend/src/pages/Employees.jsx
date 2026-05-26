import { useEffect, useState } from 'react';
import api from '../api/axios';

const empty = { fullName:'', gender:'Male', dateOfBirth:'', email:'', phoneNumber:'',
  address:'', position:'', department:'', salary:0, joiningDate:'' };

export default function Employees() {
  const [list, setList] = useState([]);
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState(empty);
  const [photo, setPhoto] = useState(null);
  const [editId, setEditId] = useState(null);
  const [show, setShow] = useState(false);

  const load = async () => {
    const [e, d] = await Promise.all([api.get('/employees'), api.get('/departments')]);
    setList(e.data); setDepts(d.data);
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k,v]) => fd.append(k, v ?? ''));
    if (photo) fd.append('photo', photo);
    if (editId) await api.put(`/employees/${editId}`, fd);
    else await api.post('/employees', fd);
    setForm(empty); setPhoto(null); setEditId(null); setShow(false); load();
  };

  const edit = (e) => {
    setForm({ ...empty, ...e,
      dateOfBirth: e.dateOfBirth?.slice(0,10) || '',
      joiningDate: e.joiningDate?.slice(0,10) || '',
      department: e.department?._id || '' });
    setEditId(e._id); setShow(true);
  };

  const remove = async (id) => {
    if (!confirm('Delete this employee?')) return;
    await api.delete(`/employees/${id}`); load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Employees</h1>
        <button onClick={()=>{setShow(true); setEditId(null); setForm(empty);}}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg">+ Add Employee</button>
      </div>

      {show && (
        <form onSubmit={submit} className="bg-white p-4 rounded-xl border mb-4 grid grid-cols-2 gap-3">
          <input required placeholder="Full name" className="border rounded px-3 py-2" value={form.fullName} onChange={e=>setForm({...form, fullName:e.target.value})}/>
          <input required type="email" placeholder="Email" className="border rounded px-3 py-2" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          <select className="border rounded px-3 py-2" value={form.gender} onChange={e=>setForm({...form, gender:e.target.value})}>
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
          <input type="date" className="border rounded px-3 py-2" value={form.dateOfBirth} onChange={e=>setForm({...form, dateOfBirth:e.target.value})}/>
          <input placeholder="Phone" className="border rounded px-3 py-2" value={form.phoneNumber} onChange={e=>setForm({...form, phoneNumber:e.target.value})}/>
          <input placeholder="Address" className="border rounded px-3 py-2" value={form.address} onChange={e=>setForm({...form, address:e.target.value})}/>
          <input placeholder="Position" className="border rounded px-3 py-2" value={form.position} onChange={e=>setForm({...form, position:e.target.value})}/>
          <select className="border rounded px-3 py-2" value={form.department} onChange={e=>setForm({...form, department:e.target.value})}>
            <option value="">-- Department --</option>
            {depts.map(d=> <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
          <input type="number" placeholder="Salary" className="border rounded px-3 py-2" value={form.salary} onChange={e=>setForm({...form, salary:e.target.value})}/>
          <input type="date" className="border rounded px-3 py-2" value={form.joiningDate} onChange={e=>setForm({...form, joiningDate:e.target.value})}/>
          <input type="file" accept="image/*" className="col-span-2" onChange={e=>setPhoto(e.target.files[0])}/>
          <div className="col-span-2 flex gap-2">
            <button className="bg-indigo-600 text-white px-4 py-2 rounded">{editId?'Update':'Create'}</button>
            <button type="button" onClick={()=>setShow(false)} className="px-4 py-2 rounded border">Cancel</button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr>
            <th className="p-3 text-left">Photo</th><th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Email</th><th className="p-3 text-left">Dept</th>
            <th className="p-3 text-left">Position</th><th className="p-3 text-right">Salary</th>
            <th className="p-3"></th></tr></thead>
          <tbody>{list.map(e=>(
            <tr key={e._id} className="border-t">
              <td className="p-2">{e.photo
                ? <img src={`/uploads/${e.photo}`} className="w-10 h-10 rounded-full object-cover"/>
                : <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-xs">{e.fullName[0]}</div>}</td>
              <td className="p-3">{e.fullName}</td>
              <td className="p-3">{e.email}</td>
              <td className="p-3">{e.department?.name||'-'}</td>
              <td className="p-3">{e.position||'-'}</td>
              <td className="p-3 text-right">{e.salary}</td>
              <td className="p-3 text-right space-x-2">
                <button onClick={()=>edit(e)} className="text-indigo-600 text-xs">Edit</button>
                <button onClick={()=>remove(e._id)} className="text-red-600 text-xs">Delete</button>
              </td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
