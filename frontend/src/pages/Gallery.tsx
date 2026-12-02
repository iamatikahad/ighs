import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';

export default function Gallery() {
  const { lang, t } = useLang();
  const [galleries, setGalleries] = useState<any[]>([]);
  useEffect(() => { get('/public/galleries').then(setGalleries).catch(() => {}); }, []);

  return (
    <div>
      <h1 className="page-title mb-6">{t('gallery')}</h1>
      {galleries.length === 0 && <p className="text-gray-500">{t('noData')}</p>}
      {galleries.map(g => (
        <section key={g.GALLERY_ID} className="mb-10">
          <h2 className="mb-4 text-xl font-bold text-brand-blue-dark">
            {lang === 'bn' && g.TITLE_BN ? g.TITLE_BN : g.TITLE_EN}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {(g.IMAGES || []).map((img: any) => (
              <figure key={img.IMAGE_ID} className="overflow-hidden rounded-lg border border-gray-200">
                <img src={assetUrl(img.IMAGE_PATH)} alt={img.CAPTION_EN || ''} className="h-40 w-full object-cover" loading="lazy" />
                {(img.CAPTION_EN || img.CAPTION_BN) && (
                  <figcaption className="bg-white p-2 text-xs text-gray-600">
                    {lang === 'bn' && img.CAPTION_BN ? img.CAPTION_BN : img.CAPTION_EN}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
