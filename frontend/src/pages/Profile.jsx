import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const e = user.employee;
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Profile</h1>
      <div className="bg-white p-6 rounded-xl border max-w-2xl">
        <div className="flex items-center gap-4 mb-6">
          {e?.photo
            ? <img src={`/uploads/${e.photo}`} className="w-20 h-20 rounded-full object-cover"/>
            : <div className="w-20 h-20 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-2xl font-bold">{user.name[0]}</div>}
          <div>
            <div className="text-xl font-bold">{user.name}</div>
            <div className="text-slate-500 text-sm">{user.email}</div>
            <div className="text-xs px-2 py-0.5 inline-block bg-slate-100 rounded mt-1">{user.role}</div>
          </div>
        </div>
        {e ? (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-slate-500">Position</dt><dd>{e.position||'-'}</dd></div>
            <div><dt className="text-slate-500">Department</dt><dd>{e.department?.name||'-'}</dd></div>
            <div><dt className="text-slate-500">Phone</dt><dd>{e.phoneNumber||'-'}</dd></div>
            <div><dt className="text-slate-500">Gender</dt><dd>{e.gender||'-'}</dd></div>
            <div><dt className="text-slate-500">DOB</dt><dd>{e.dateOfBirth?new Date(e.dateOfBirth).toLocaleDateString():'-'}</dd></div>
            <div><dt className="text-slate-500">Joining</dt><dd>{e.joiningDate?new Date(e.joiningDate).toLocaleDateString():'-'}</dd></div>
            <div className="col-span-2"><dt className="text-slate-500">Address</dt><dd>{e.address||'-'}</dd></div>
            <div><dt className="text-slate-500">Salary</dt><dd className="font-semibold">{e.salary}</dd></div>
          </dl>
        ) : <p className="text-slate-500 text-sm">No employee record linked to this account.</p>}
      </div>
    </div>
  );
}
