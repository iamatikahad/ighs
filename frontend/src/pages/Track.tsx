import { useState } from 'react';
import { get } from '../services/api';

const STATUSES: Record<string, string> = {
  DRAFT: 'Draft', SUBMITTED: 'Submitted', UNDER_REVIEW: 'Under Review',
  DOCUMENTS_REQUIRED: 'Documents Required', APPROVED: 'Approved',
  SELECTED: 'Selected', WAITING_LIST: 'Waiting List', REJECTED: 'Rejected',
};

export default function Track() {
  const [appNo, setAppNo] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const search = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setResult(null);
    try { setResult(await get(`/public/admission/track/${encodeURIComponent(appNo)}`, { phone })); }
    catch (err: any) { setError(err?.response?.data?.error || 'Not found — check Application ID and guardian phone'); }
  };

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="page-title mb-2">Track Application</h1>
      <p className="mb-6 text-sm text-gray-500">Enter your Application ID and the guardian phone number used during submission.</p>
      <form onSubmit={search} className="card space-y-4 p-6">
        <input className="input" placeholder="Application ID (e.g. IGS-2025-000123)" value={appNo} onChange={e => setAppNo(e.target.value)} required />
        <input className="input" placeholder="Guardian Phone" value={phone} onChange={e => setPhone(e.target.value)} required />
        <button className="btn-primary w-full">Track</button>
      </form>
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {result && (
        <div className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold">{result.STUDENT_NAME_EN}</div>
              <div className="text-sm text-gray-500">{result.APPLICATION_NO} • Applied {String(result.CREATED_AT).slice(0, 10)}</div>
            </div>
            <span className="rounded-full bg-brand-blue/10 px-4 py-1.5 text-sm font-semibold text-brand-blue">
              {STATUSES[result.STATUS] || result.STATUS}
            </span>
          </div>
          {result.ADMIN_NOTE && <p className="mt-4 rounded bg-amber-50 p-3 text-sm text-amber-800">{result.ADMIN_NOTE}</p>}
        </div>
      )}
    </div>
  );
}
