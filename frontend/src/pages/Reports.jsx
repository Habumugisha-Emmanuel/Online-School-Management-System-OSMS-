import api from '../api/axios';

const REPORTS = [
  { key:'employees', label:'Employees Report' },
  { key:'attendance', label:'Attendance Report' },
  { key:'payroll', label:'Payroll Report' },
  { key:'leaves', label:'Leaves Report' },
];

export default function Reports() {
  const download = async (key) => {
    const r = await api.get(`/reports/${key}?format=pdf`, { responseType:'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a'); a.href = url; a.download = `${key}.pdf`; a.click();
  };
  const print = async (key) => {
    const r = await api.get(`/reports/${key}?format=pdf`, { responseType:'blob' });
    const url = URL.createObjectURL(r.data);
    const w = window.open(url); w?.addEventListener('load', () => w.print());
  };
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Reports</h1>
      <div className="grid grid-cols-2 gap-4">
        {REPORTS.map(r => (
          <div key={r.key} className="bg-white p-5 rounded-xl border">
            <div className="font-semibold mb-3">{r.label}</div>
            <div className="flex gap-2">
              <button onClick={()=>download(r.key)} className="bg-indigo-600 text-white px-3 py-1.5 rounded text-sm">⬇ Download PDF</button>
              <button onClick={()=>print(r.key)} className="border px-3 py-1.5 rounded text-sm">🖨 Print</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
