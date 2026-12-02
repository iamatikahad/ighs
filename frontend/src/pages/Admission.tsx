import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

// Admission landing: session info, enabled classes, circular, track link.
export default function Admission() {
  const { lang } = useLang();
  const [info, setInfo] = useState<any>(null);
  useEffect(() => { get('/public/admission-info').then(setInfo).catch(() => {}); }, []);
  const pick = (o: any, en: string, bn: string) => (lang === 'bn' && o?.[bn]) || o?.[en] || '';

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="card bg-gradient-to-r from-brand-blue to-brand-blue-dark p-8 text-white">
        <h1 className="text-2xl font-bold">Online Admission — Class 6 to Class 10</h1>
        {info?.open
          ? <p className="mt-2 text-blue-100">Session: {info.session.SESSION_NAME} ({String(info.session.START_DATE || '').slice(0, 10)} — {String(info.session.END_DATE || '').slice(0, 10)})</p>
          : <p className="mt-2 text-blue-100">Applications are currently closed. Please check back later.</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {info?.open && <Link to="/apply" className="rounded-lg bg-white px-5 py-2.5 font-semibold text-brand-blue-dark hover:bg-blue-50">Apply Now</Link>}
          <Link to="/admission/track" className="rounded-lg border border-white/60 px-5 py-2.5 font-semibold text-white hover:bg-white/10">Check Application Status</Link>
          {info?.session?.CIRCULAR_PATH && <a href={assetUrl(info.session.CIRCULAR_PATH)} target="_blank" rel="noreferrer" className="rounded-lg border border-white/60 px-5 py-2.5 font-semibold text-white hover:bg-white/10">Admission Circular</a>}
        </div>
      </div>

      {info?.classes?.length > 0 && (
        <div className="card p-6">
          <h2 className="mb-4 text-lg font-bold text-brand-blue-dark">Classes Open for Admission</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {info.classes.map((c: any) => (
              <div key={c.CLASS_ID} className="rounded-lg border p-4 text-center">
                <div className="font-bold text-brand-blue-dark">{pick(c, 'NAME_EN', 'NAME_BN')}</div>
                {c.SEATS != null && <div className="text-xs text-gray-500">Seats: {c.SEATS}</div>}
                {c.ELIGIBILITY && <div className="mt-1 text-xs text-gray-400">{c.ELIGIBILITY}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {info?.session?.INSTRUCTIONS_EN && (
        <div className="card p-6">
          <h2 className="mb-3 text-lg font-bold text-brand-blue-dark">Application Instructions</h2>
          <p className="whitespace-pre-line text-gray-700">{pick(info.session, 'INSTRUCTIONS_EN', 'INSTRUCTIONS_BN')}</p>
        </div>
      )}
    </div>
  );
}
