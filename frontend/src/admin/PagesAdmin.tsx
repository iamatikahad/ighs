import { useEffect, useState } from 'react';
import { get, put } from '../services/api';
import { Pencil, X } from 'lucide-react';

export default function PagesAdmin() {
  const [pages, setPages] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [bodies, setBodies] = useState({ en: '', bn: '' });

  const load = () => get('/admin/pages', { limit: 100 }).then((r: any) => setPages(r.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const open = async (p: any) => {
    setEditing(p);
    const full = await get(`/public/pages/${p.SLUG}`);
    setBodies({ en: full?.BODY_EN || '', bn: full?.BODY_BN || '' });
  };

  const save = async () => {
    await put(`/admin/pages/${editing.PAGE_ID}/translations`, { lang: 'en', body: bodies.en });
    await put(`/admin/pages/${editing.PAGE_ID}/translations`, { lang: 'bn', body: bodies.bn });
    setEditing(null);
  };

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Website Pages (CMS Content)</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left"><tr><th className="p-3">Slug</th><th className="p-3">Title (EN)</th><th className="p-3">Title (BN)</th><th className="p-3">Active</th><th className="p-3" /></tr></thead>
          <tbody>
            {pages.map(p => (
              <tr key={p.PAGE_ID} className="border-t">
                <td className="p-3 font-mono text-xs">/{p.SLUG}</td>
                <td className="p-3">{p.TITLE_EN}</td>
                <td className="p-3">{p.TITLE_BN}</td>
                <td className="p-3">{p.IS_ACTIVE === 1 ? 'Yes' : 'No'}</td>
                <td className="p-3"><button onClick={() => open(p)} className="text-brand-blue"><Pencil size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Edit: {editing.SLUG}</h2>
              <button onClick={() => setEditing(null)}><X /></button>
            </div>
            <label className="label">Body (English)</label>
            <textarea className="input mb-4 font-mono text-xs" rows={10} value={bodies.en} onChange={e => setBodies({ ...bodies, en: e.target.value })} />
            <label className="label">Body (বাংলা)</label>
            <textarea className="input mb-4 font-mono text-xs" rows={10} value={bodies.bn} onChange={e => setBodies({ ...bodies, bn: e.target.value })} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
              <button onClick={save} className="btn-primary">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
