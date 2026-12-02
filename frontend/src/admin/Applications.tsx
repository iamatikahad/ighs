import { useEffect, useState, useCallback } from 'react';
import { get, put, del, assetUrl } from '../services/api';
import { uploadFile } from '../services/api';
import { Search, Check, X } from 'lucide-react';

const STATUSES = ['PENDING', 'APPROVED', 'REJECTED', 'WAITLIST'];

export default function Applications() {
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState<any>(null);
  const limit = 15;

  const load = useCallback(() => {
    get('/admin/applications', { page, limit, status, q }).then((r: any) => {
      setData(r.data); setTotal(r.total);
    }).catch(() => {});
  }, [page, status, q]);
  useEffect(load, [load]);

  const setStatusOf = async (id: any, s: string) => {
    await put(`/admin/applications/${id}/status`, { status: s });
    load();
  };
  const remove = async (id: any) => {
    if (confirm('Delete this application?')) { await del(`/admin/applications/${id}`); load(); }
  };

  const pages = Math.ceil(total / limit);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold text-gray-900">Admission Applications</h1>
      <div className="card mb-4 flex flex-wrap items-center gap-2 p-3">
        <Search size={16} className="text-gray-400" />
        <input className="input max-w-xs" placeholder="Search name / app no…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        <select className="input max-w-[160px]" value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="p-3">App No</th><th className="p-3">Student</th><th className="p-3">Father</th>
              <th className="p-3">Phone</th><th className="p-3">Applied</th><th className="p-3">Status</th><th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map(a => (
              <tr key={a.APPLICATION_ID} className="border-t">
                <td className="p-3 font-mono text-xs">{a.APPLICATION_NO}</td>
                <td className="p-3">{a.STUDENT_NAME_EN}</td>
                <td className="p-3">{a.FATHER_NAME}</td>
                <td className="p-3">{a.GUARDIAN_PHONE}</td>
                <td className="p-3">{a.CREATED_AT?.slice(0, 10)}</td>
                <td className="p-3"><span className={`rounded px-2 py-0.5 text-xs font-semibold ${a.STATUS === 'APPROVED' ? 'bg-green-100 text-green-700' : a.STATUS === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{a.STATUS}</span></td>
                <td className="p-3">
                  <button onClick={() => setDetail(a)} className="mr-2 text-brand-blue hover:underline text-xs">View</button>
                  <select className="input mr-2 inline-block w-auto py-1 text-xs" value={a.STATUS}
                    onChange={e => setStatusOf(a.APPLICATION_ID, e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button onClick={() => remove(a.APPLICATION_ID)} className="text-red-600 text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-outline text-xs">Prev</button>
          <span>Page {page}/{pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-outline text-xs">Next</button>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDetail(null)}>
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">Application {detail.APPLICATION_NO}</h2>
              <button onClick={() => setDetail(null)}><X /></button>
            </div>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {['STUDENT_NAME_EN','STUDENT_NAME_BN','FATHER_NAME','MOTHER_NAME','DATE_OF_BIRTH','GENDER','GUARDIAN_PHONE','GUARDIAN_EMAIL','PREVIOUS_SCHOOL','PRESENT_ADDRESS','PERMANENT_ADDRESS','STATUS'].map(k => (
                <div key={k} className="col-span-2 border-b py-1">
                  <dt className="text-xs text-gray-400">{k.replace(/_/g, ' ')}</dt>
                  <dd>{String(detail[k] ?? '—')}</dd>
                </div>
              ))}
            </dl>
            {detail.PHOTO_PATH && <img src={assetUrl(detail.PHOTO_PATH)} className="mt-3 h-24 rounded" alt="" />}
            {detail.DOCUMENT_PATH && <a href={assetUrl(detail.DOCUMENT_PATH)} target="_blank" className="mt-2 inline-block text-sm text-brand-blue underline">View document</a>}
          </div>
        </div>
      )}
    </div>
  );
}
