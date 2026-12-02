import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

export default function Videos() {
  const { lang, t } = useLang();
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => { get('/public/videos').then(setItems).catch(() => {}); }, []);

  return (
    <div>
      <h1 className="page-title mb-6">{t('videos')}</h1>
      {items.length === 0 && <p className="text-gray-500">{t('noData')}</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {items.map(v => (
          <div key={v.VIDEO_ID} className="card overflow-hidden">
            <div className="aspect-video bg-black">
              {v.VIDEO_URL.includes('youtube') || v.VIDEO_URL.includes('youtu.be') ? (
                <iframe className="h-full w-full" src={toEmbed(v.VIDEO_URL)} title={v.TITLE_EN} allowFullScreen />
              ) : (
                <video className="h-full w-full" controls poster={assetUrl(v.THUMBNAIL_PATH) || undefined} src={assetUrl(v.VIDEO_URL)} />
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold">{lang === 'bn' && v.TITLE_BN ? v.TITLE_BN : v.TITLE_EN}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function toEmbed(url: string) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}
