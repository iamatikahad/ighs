import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';
import { Search, Download, Pin } from 'lucide-react';

export default function Notices() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState('');

  const load = () => get('/public/notices', q ? { q } : undefined).then(setItems).catch(() => {});
  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1 className="page-title mb-6">{t('notices')}</h1>
      <div className="mb-6 flex gap-2">
        <input className="input max-w-sm" placeholder={t('search')} value={q}
          onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && load()} />
        <button className="btn-primary" onClick={load}><Search size={16} /></button>
      </div>
      <div className="space-y-4">
        {items.length === 0 && <p className="text-gray-500">{t('noData')}</p>}
        {items.map(n => (
          <div key={n.NOTICE_ID} className="card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gray-900">
                  {n.IS_PINNED === 1 && <Pin size={14} className="mr-1 inline text-red-600" />}
                  {lang === 'bn' && n.TITLE_BN ? n.TITLE_BN : n.TITLE_EN}
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  {n.PUBLISH_DATE?.slice(0, 10)} {n.EXPIRE_DATE ? `— ${n.EXPIRE_DATE.slice(0, 10)}` : ''}
                </p>
                {n.BODY_EN && <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">{n.BODY_EN}</p>}
              </div>
              {n.ATTACHMENT_PATH && (
                <a href={assetUrl(n.ATTACHMENT_PATH)} target="_blank" rel="noreferrer"
                  className="btn-outline shrink-0 text-xs"><Download size={14} className="mr-1" />{t('download')}</a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
