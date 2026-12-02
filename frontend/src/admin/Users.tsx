import { useEffect, useState } from 'react';
import { get, post, put, del } from '../services/api';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({ roleCodes: [] });
  const [error, setError] = useState('');

  const load = () => {
    get('/admin/users').then(setUsers).catch(() => {});
    get('/admin/roles').then(setRoles).catch(() => {});
  };
  useEffect(load, []);

  const openNew = () => { setEditing({}); setForm({ roleCodes: [] }); setError(''); };
  const openEdit = (u: any) => {
    setEditing(u);
    setForm({ username: u.USERNAME, email: u.EMAIL, fullName: u.FULL_NAME, isActive: u.IS_ACTIVE === 1,
      roleCodes: u.ROLES ? u.ROLES.split(',') : [], password: '' });
    setError('');
  };

  const save = async () => {
    setError('');
    try {
      const payload: any = {
        username: form.username, email: form.email, fullName: form.fullName,
        isActive: form.isActive ? 1 : 0, roleCodes: form.roleCodes,
      };
      if (form.password) payload.password = form.password;
      if (editing.USER_ID) {
        await put(`/admin/users/${editing.USER_ID}`, payload);
      } else {
        payload.password = form.password;
        await post('/admin/users', payload);
      }
      setEditing(null); load();
    } catch (e: any) { setError(e.response?.data?.error || 'Save failed'); }
  };

  const remove = async (u: any) => {
    if (confirm(`Delete user ${u.USERNAME}?`)) { await del(`/admin/users/${u.USER_ID}`); load(); }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Users & Roles</h1>
        <button onClick={openNew} className="btn-primary flex items-center gap-1 text-sm"><Plus size={16} /> Add User</button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr><th className="p-3">Username</th><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Roles</th><th className="p-3">Active</th><th className="p-3">Last Login</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.USER_ID} className="border-t">
                <td className="p-3 font-medium">{u.USERNAME}</td>
                <td className="p-3">{u.FULL_NAME}</td>
                <td className="p-3">{u.EMAIL}</td>
                <td className="p-3">{u.ROLES}</td>
                <td className="p-3">{u.IS_ACTIVE === 1 ? 'Yes' : 'No'}</td>
                <td className="p-3 text-xs text-gray-500">{u.LAST_LOGIN?.slice(0, 10) || '—'}</td>
                <td className="p-3">
                  <button onClick={() => openEdit(u)} className="mr-2 text-brand-blue"><Pencil size={15} /></button>
                  <button onClick={() => remove(u)} className="text-red-600"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md rounded-xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">{editing.USER_ID ? 'Edit User' : 'New User'}</h2>
              <button onClick={() => setEditing(null)}><X /></button>
            </div>
            <div className="space-y-3">
              <input className="input" placeholder="Username *" value={form.username || ''} onChange={e => setForm({ ...form, username: e.target.value })} />
              <input className="input" placeholder="Email *" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} />
              <input className="input" placeholder="Full Name *" value={form.fullName || ''} onChange={e => setForm({ ...form, fullName: e.target.value })} />
              <input type="password" className="input" placeholder={editing.USER_ID ? 'New password (leave blank to keep)' : 'Password *'}
                value={form.password || ''} onChange={e => setForm({ ...form, password: e.target.value })} />
              <div>
                <label className="label">Roles</label>
                <div className="flex gap-4">
                  {roles.map(r => (
                    <label key={r.ROLE_CODE} className="flex items-center gap-1 text-sm">
                      <input type="checkbox" checked={form.roleCodes?.includes(r.ROLE_CODE)}
                        onChange={e => setForm({ ...form, roleCodes: e.target.checked ? [...(form.roleCodes || []), r.ROLE_CODE] : (form.roleCodes || []).filter((c: string) => c !== r.ROLE_CODE) })} />
                      {r.ROLE_NAME}
                    </label>
                  ))}
                </div>
              </div>
              {editing.USER_ID && (
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} /> Active
                </label>
              )}
            </div>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button onClick={save} className="btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
