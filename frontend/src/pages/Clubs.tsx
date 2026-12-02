import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

export default function Clubs() {
  const { lang } = useLang();
  const [clubs, setClubs] = useState<any[]>([]);
  useEffect(() => { get<any[]>('/public/clubs').then(setClubs).catch(() => {}); }, []);
  const pick = (o: any, en: string, bn: string) => (lang === 'bn' && o[bn]) || o[en] || '';
  return (
    <div>
      <h1 className="page-title mb-6">Clubs & Societies</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {clubs.map(c => (
          <div key={c.CLUB_ID} className="card overflow-hidden">
            {c.LOGO_PATH ? <img src={assetUrl(c.LOGO_PATH)} alt="" className="h-40 w-full object-cover" />
              : <div className="flex h-40 items-center justify-center bg-brand-blue/10 text-4xl">🏅</div>}
            <div className="p-4">
              <h3 className="font-bold text-brand-blue-dark">{pick(c, 'NAME_EN', 'NAME_BN')}</h3>
              {c.COORDINATOR && <p className="text-xs text-gray-500">Coordinator: {c.COORDINATOR}</p>}
              <p className="mt-2 text-sm text-gray-600">{pick(c, 'DESCRIPTION_EN', 'DESCRIPTION_BN')}</p>
              {(c.ACTIVITIES || []).length > 0 && (
                <ul className="mt-3 space-y-1 border-t pt-3 text-xs text-gray-500">
                  {c.ACTIVITIES.map((a: any) => <li key={a.ACTIVITY_ID}>• {pick(a, 'TITLE_EN', 'TITLE_BN')} {a.EVENT_DATE ? `(${String(a.EVENT_DATE).slice(0, 10)})` : ''}</li>)}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
      {clubs.length === 0 && <div className="card p-8 text-center text-gray-500">Clubs will be published by the administration.</div>}
    </div>
  );
}
