import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

// Public Headmaster page driven by HEADMASTER_PROFILES
export default function Headmaster() {
  const { lang } = useLang();
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { get<any[]>('/public/headmaster').then(setRows).catch(() => {}); }, []);
  const pick = (r: any, en: string, bn: string) => (lang === 'bn' && r[bn]) || r[en] || '';
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="page-title mb-6">Headmaster</h1>
      {rows.length === 0 && <div className="card p-8 text-center text-gray-500">Profile will be published by the school administration.</div>}
      {rows.map(r => (
        <div key={r.PROFILE_ID} className="card flex flex-col gap-6 p-6 sm:flex-row">
          <div className="shrink-0">
            {r.PHOTO_PATH
              ? <img src={assetUrl(r.PHOTO_PATH)} alt={pick(r, 'NAME_EN', 'NAME_BN')} className="h-48 w-40 rounded-lg object-cover" />
              : <div className="flex h-48 w-40 items-center justify-center rounded-lg bg-gray-200 text-4xl text-gray-400">👤</div>}
          </div>
          <div>
            <h2 className="text-xl font-bold text-brand-blue-dark">{pick(r, 'NAME_EN', 'NAME_BN')}</h2>
            <p className="text-sm text-gray-500">{pick(r, 'DESIGNATION_EN', 'DESIGNATION_BN')}</p>
            {(r.TENURE_START || r.TENURE_END) && <p className="mt-1 text-xs text-gray-400">{String(r.TENURE_START || '').slice(0, 10)} — {r.TENURE_END ? String(r.TENURE_END).slice(0, 10) : 'Present'}</p>}
            <p className="mt-4 whitespace-pre-line text-gray-700">{pick(r, 'MESSAGE_EN', 'MESSAGE_BN')}</p>
            {r.SIGNATURE_PATH && <img src={assetUrl(r.SIGNATURE_PATH)} alt="signature" className="mt-4 h-16" />}
          </div>
        </div>
      ))}
    </div>
  );
}
