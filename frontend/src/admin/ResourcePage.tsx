import { useEffect, useState, useCallback } from 'react';
import { get, post, put, del, uploadFile, assetUrl } from '../services/api';
import { clearSettingsCache } from '../services/settings';
import { RESOURCE_CONFIGS, Field } from './resources';
import { Search, Plus, Pencil, Trash2, X, Upload } from 'lucide-react';

export default function ResourcePage({ resource }: { resource: string }) {
  const cfg = RESOURCE_CONFIGS[resource];
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [appliedQ, setAppliedQ] = useState('');
  const [editing, setEditing] = useState<any | null>(null); // {} = new
  const [form, setForm] = useState<any>({});
  const [optionsMap, setOptionsMap] = useState<Record<string, { value: any; label: string }[]>>({});
  const [error, setError] = useState('');
  const limit = 15;

  const load = useCallback(() => {
    get(`/admin/${resource}`, { page, limit, q: appliedQ }).then((r: any) => {
      setData(r.data); setTotal(r.total);
    }).catch(() => {});
  }, [resource, page, appliedQ]);

  useEffect(() => { setPage(1); load(); }, [resource]);
  useEffect(load, [load]);

  useEffect(() => {
    if (!editing) return;
    const map: Record<string, any> = {};
    for (const f of cfg.fields) if (typeof f.options === 'function') {
      (f.options as Function)().then((opts: any[]) => { map[f.name] = opts; setOptionsMap(m => ({ ...m, ...map })); });
    }
  }, [editing]);

  const openNew = () => { setEditing({}); setForm({}); setError(''); };
  const openEdit = (row: any) => {
    const f: any = {};
    for (const fld of cfg.fields) {
      let v = row[fld.name];
      if (fld.type === 'checkbox') v = v === 1 || v === true;
      if (fld.type === 'date' && v) v = String(v).slice(0, 10);
      f[fld.name] = v ?? '';
    }
    setEditing(row); setForm(f); setError('');
  };

  const save = async () => {
    setError('');
    const payload: any = {};
    for (const f of cfg.fields) {
      let v = form[f.name];
      if (f.type === 'checkbox') v = v ? 1 : 0;
      if (v === '' || v === undefined) v = f.type === 'checkbox' ? 0 : null;
      payload[f.name] = v;
    }
    try {
      if (editing.ID !== undefined || editing[cfgKey(resource)] !== undefined) {
        await put(`/admin/${resource}/${editing.ID ?? editing[cfgKey(resource)]}`, payload);
      } else {
        await post(`/admin/${resource}`, payload);
      }
      if (resource === 'settings') clearSettingsCache();
      setEditing(null); load();
    } catch (e: any) { setError(e.response?.data?.error || 'Save failed'); }
  };

  const remove = async (row: any) => {
    if (!confirm('Delete this record?')) return;
    await del(`/admin/${resource}/${row.ID ?? row[cfgKey(resource)]}`);
    load();
  };

  const upload = async (file: File, field: string) => {
    const res = await uploadFile(file);
    setForm((f: any) => ({ ...f, [field]: res.path }));
  };

  const pkKey = cfgKey(resource);
  const pages = Math.ceil(total / limit);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{cfg.title}</h1>
        <button onClick={openNew} className="btn-primary flex items-center gap-1 text-sm"><Plus size={16} /> Add New</button>
      </div>

      <div className="card mb-4 flex items-center gap-2 p-3">
        <Search size={16} className="text-gray-400" />
        <input className="flex-1 bg-transparent text-sm outline-none" placeholder="Search…"
          value={q} onChange={e => setQ(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (setAppliedQ(q), setPage(1))} />
        <button onClick={() => { setAppliedQ(q); setPage(1); }} className="btn-outline text-xs">Search</button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>{cfg.columns.map(c => <th key={c} className="p-3 font-semibold text-gray-600">{c}</th>)}<th className="p-3" /></tr>
          </thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={cfg.columns.length + 1} className="p-6 text-center text-gray-500">No records</td></tr>}
            {data.map((row, i) => (
              <tr key={row[pkKey] ?? i} className="border-t hover:bg-gray-50">
                {cfg.columns.map(c => (
                  <td key={c} className="max-w-[200px] truncate p-3">
                    {resource === 'settings' && c === 'SETTING_VALUE' ? (
                      <input
                        className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-sm hover:border-gray-300 focus:border-brand-blue focus:outline-none"
                        defaultValue={row[c] ?? ''}
                        onBlur={async e => {
                          const v = e.target.value;
                          if (v === String(row[c] ?? '')) return;
                          try {
                            await put(`/admin/settings/${row.ID}`, { SETTING_VALUE: v });
                            clearSettingsCache(); load();
                          } catch { /* keep old value */ }
                        }}
                        onKeyDown={e => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                      />
                    ) : (
                      typeof row[c] === 'boolean' || row[c] === 0 || row[c] === 1 ? (row[c] ? 'Yes' : 'No') : String(row[c] ?? '')
                    )}
                  </td>
                ))}
                <td className="p-3 text-right">
                  <button onClick={() => openEdit(row)} className="mr-2 text-brand-blue hover:text-brand-blue-dark"><Pencil size={15} /></button>
                  <button onClick={() => remove(row)} className="text-red-600 hover:text-red-700"><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-outline text-xs">Prev</button>
          <span>Page {page} / {pages} ({total} records)</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-outline text-xs">Next</button>
        </div>
      )}

      {/* Modal */}
      {editing !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing[pkKey] !== undefined ? 'Edit' : 'Add'} — {cfg.title}</h2>
              <button onClick={() => setEditing(null)}><X /></button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {cfg.fields.map(f => (
                <div key={f.name} className={f.wide ? 'sm:col-span-2' : ''}>
                  <label className="label">{f.label}{f.required && ' *'}</label>
                  {f.type === 'textarea' ? (
                    <textarea className="input" rows={4} value={form[f.name] || ''} onChange={e => setForm({ ...form, [f.name]: e.target.value })} />
                  ) : f.type === 'select' ? (
                    <select className="input" value={form[f.name] ?? ''} onChange={e => setForm({ ...form, [f.name]: e.target.value ? Number(e.target.value) || e.target.value : null })}>
                      <option value="">—</option>
                      {(optionsMap[f.name] || []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : f.type === 'checkbox' ? (
                    <input type="checkbox" checked={!!form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.checked })} className="h-5 w-5" />
                  ) : f.type === 'image' ? (
                    <div>
                      {form[f.name] && <img src={assetUrl(form[f.name])} className="mb-2 h-20 rounded border" alt="" />}
                      <input type="file" accept="image/*,application/pdf" className="input text-xs"
                        onChange={e => e.target.files?.[0] && upload(e.target.files[0], f.name)} />
                    </div>
                  ) : (
                    <input type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                      className="input" value={form[f.name] ?? ''} required={f.required}
                      onChange={e => setForm({ ...form, [f.name]: e.target.value })} />
                  )}
                </div>
              ))}
            </div>
            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button onClick={save} className="btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const PK_MAP: Record<string, string> = {
  notices: 'NOTICE_ID', news: 'NEWS_ID', teachers: 'TEACHER_ID', staff: 'STAFF_ID',
  committee: 'MEMBER_ID', classes: 'CLASS_ID', subjects: 'SUBJECT_ID', sessions: 'SESSION_ID',
  examinations: 'EXAM_ID', results: 'RESULT_ID', galleries: 'GALLERY_ID', videos: 'VIDEO_ID',
  settings: 'ID',
  menus: 'MENU_ID', home_sections: 'SECTION_ID', sliders: 'SLIDER_ID', headmaster: 'PROFILE_ID',
  achievements: 'ACHIEVEMENT_ID', clubs: 'CLUB_ID', club_activities: 'ACTIVITY_ID',
  calendar: 'CALENDAR_ID', routines: 'ROUTINE_ID', exam_routines: 'EXAM_ROUTINE_ID',
  admission_sessions: 'ADMISSION_SESSION_ID', admission_class_settings: 'SETTING_ID',
  merit_list: 'MERIT_ID', attendance: 'ATTENDANCE_ID', students: 'STUDENT_ID',
  guardians: 'GUARDIAN_ID', admission_documents: 'DOC_ID',
};
function cfgKey(r: string) { return PK_MAP[r]; }
