import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

export default function News() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { get('/public/news').then(setItems).catch(() => {}); }, []);

  return (
    <div>
      <h1 className="page-title mb-6">{t('news')}</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {items.length === 0 && <p className="text-gray-500">{t('noData')}</p>}
        {items.map(n => (
          <article key={n.NEWS_ID} className="card overflow-hidden">
            {n.IMAGE_PATH && <img src={assetUrl(n.IMAGE_PATH)} alt="" className="h-48 w-full object-cover" />}
            <div className="p-5">
              <h3 className="font-semibold text-gray-900">{lang === 'bn' && n.TITLE_BN ? n.TITLE_BN : n.TITLE_EN}</h3>
              <p className="mt-1 text-xs text-gray-400">{n.CREATED_AT?.slice(0, 10)}{n.EVENT_DATE ? ` • ${n.EVENT_DATE.slice(0, 10)}` : ''}</p>
              {n.BODY_EN && <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-sm text-gray-600">{n.BODY_EN}</p>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
