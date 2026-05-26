import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function Departments() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name:'', description:'' });
  const [editId, setEditId] = useState(null);

  const load = async () => setList((await api.get('/departments')).data);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (editId) await api.put(`/departments/${editId}`, form);
    else await api.post('/departments', form);
    setForm({ name:'', description:'' }); setEditId(null); load();
  };

  const remove = async (id) => {
    if (!confirm('Delete?')) return;
    await api.delete(`/departments/${id}`); load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Departments</h1>
      <form onSubmit={submit} className="bg-white p-4 rounded-xl border mb-4 flex gap-2">
        <input required placeholder="Name" className="border rounded px-3 py-2 flex-1"
          value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
        <input placeholder="Description" className="border rounded px-3 py-2 flex-1"
          value={form.description} onChange={e=>setForm({...form, description:e.target.value})}/>
        <button className="bg-indigo-600 text-white px-4 rounded">{editId?'Update':'Add'}</button>
      </form>
      <div className="bg-white rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-slate-100"><tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Description</th><th></th></tr></thead>
          <tbody>{list.map(d=>(
            <tr key={d._id} className="border-t">
              <td className="p-3 font-medium">{d.name}</td>
              <td className="p-3 text-slate-600">{d.description}</td>
              <td className="p-3 text-right space-x-2">
                <button onClick={()=>{setEditId(d._id); setForm({name:d.name, description:d.description||''});}} className="text-indigo-600 text-xs">Edit</button>
                <button onClick={()=>remove(d._id)} className="text-red-600 text-xs">Delete</button>
              </td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
