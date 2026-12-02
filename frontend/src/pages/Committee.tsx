import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

export default function Committee() {
  const { t } = useLang();
  const [members, setMembers] = useState<any[]>([]);
  useEffect(() => { get('/public/committee').then(setMembers).catch(() => {}); }, []);

  return (
    <div>
      <h1 className="page-title mb-6">{t('committee')}</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map(m => (
          <div key={m.MEMBER_ID} className="card flex items-center gap-4 p-4">
            {m.PHOTO_PATH
              ? <img src={assetUrl(m.PHOTO_PATH)} className="h-16 w-16 rounded-full object-cover" alt="" />
              : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-green/10 text-xl font-bold text-brand-green">{(m.NAME_EN || '?')[0]}</div>}
            <div>
              <div className="font-semibold">{m.NAME_EN}</div>
              {m.NAME_BN && <div className="text-sm text-gray-500">{m.NAME_BN}</div>}
              <div className="text-sm text-brand-green">{m.DESIGNATION}</div>
            </div>
          </div>
        ))}
      </div>
      {members.length === 0 && <p className="text-gray-500">{t('noData')}</p>}
    </div>
  );
}
