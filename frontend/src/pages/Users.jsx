import { useEffect, useState } from 'react';
import api from '../api/axios';

const empty = { name:'', email:'', password:'', role:'employee', permissions:'', active:true };

export default function Users() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = async () => setList((await api.get('/users')).data);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    const payload = { ...form,
      permissions: form.permissions ? form.permissions.split(',').map(s=>s.trim()).filter(Boolean) : [] };
    if (editId) await api.put(`/users/${editId}`, payload);
    else await api.post('/users', payload);
    setForm(empty); setEditId(null); load();
  };

  const remove = async (id) => { if (!confirm('Delete?')) return; await api.delete(`/users/${id}`); load(); };

  const edit = (u) => {
    setEditId(u._id);
    setForm({ name:u.name, email:u.email, password:'', role:u.role,
      permissions:(u.permissions||[]).join(','), active:u.active });
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">System Users</h1>
      <form onSubmit={submit} className="bg-white p-4 rounded-xl border mb-4 grid grid-cols-3 gap-2">
        <input required placeholder="Name" className="border rounded px-2 py-2" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
        <input required type="email" placeholder="Email" className="border rounded px-2 py-2" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
        <input type="password" placeholder={editId?'Password (leave blank to keep)':'Password'} className="border rounded px-2 py-2" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
        <select className="border rounded px-2 py-2" value={form.role} onChange={e=>setForm({...form, role:e.target.value})}>
          <option value="admin">admin</option><option value="hr">hr</option><option value="employee">employee</option>
        </select>
        <input placeholder="Permissions (comma separated)" className="border rounded px-2 py-2 col-span-2" value={form.permissions} onChange={e=>setForm({...form, permissions:e.target.value})}/>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form, active:e.target.checked})}/> Active</label>
        <button className="bg-indigo-600 text-white rounded col-span-2">{editId?'Update':'Create'}</button>
      </form>

      <div className="bg-white rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr>
            <th className="p-3 text-left">Name</th><th className="p-3 text-left">Email</th>
            <th className="p-3">Role</th><th className="p-3 text-left">Permissions</th>
            <th className="p-3">Active</th><th></th></tr></thead>
          <tbody>{list.map(u=>(
            <tr key={u._id} className="border-t">
              <td className="p-3">{u.name}</td><td className="p-3">{u.email}</td>
              <td className="p-3 text-center">{u.role}</td>
              <td className="p-3 text-xs">{(u.permissions||[]).join(', ')||'-'}</td>
              <td className="p-3 text-center">{u.active?'✅':'❌'}</td>
              <td className="p-3 text-right space-x-2">
                <button onClick={()=>edit(u)} className="text-indigo-600 text-xs">Edit</button>
                <button onClick={()=>remove(u._id)} className="text-red-600 text-xs">Delete</button>
              </td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
