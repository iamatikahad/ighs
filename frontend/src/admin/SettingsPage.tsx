import { useEffect, useState } from 'react';
import { get, put, post, assetUrl } from '../services/api';
import { uploadFile } from '../services/api';
import { ImagePlus } from 'lucide-react';

// Site assets (logo / banner) stored as SCHOOL_SETTINGS rows.
export default function SettingsPage() {
  const [assets, setAssets] = useState<Record<string, any>>({});

  const load = () => get('/admin/settings', { limit: 100 }).then((r: any) => {
    const map: Record<string, any> = {};
    for (const row of r.data) if (['logo_path', 'banner_path'].includes(row.SETTING_KEY) && row.LANG === 'en') map[row.SETTING_KEY] = row;
    setAssets(map);
  }).catch(() => {});
  useEffect(() => { load(); }, []);

  const setAsset = async (key: string, file: File) => {
    const res = await uploadFile(file);
    const existing = assets[key];
    if (existing) await put(`/admin/settings/${existing.ID}`, { SETTING_VALUE: res.path });
    else await post('/admin/settings', { SETTING_KEY: key, SETTING_VALUE: res.path, LANG: 'en' });
    load();
  };

  return (
    <div className="mb-8">
      <h2 className="mb-3 text-lg font-bold text-gray-900">Site Assets</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {['logo_path', 'banner_path'].map(key => (
          <div key={key} className="card flex items-center gap-4 p-4">
            {assets[key]?.SETTING_VALUE
              ? <img src={assetUrl(assets[key].SETTING_VALUE)} className="h-16 w-16 rounded object-contain" alt="" />
              : <div className="flex h-16 w-16 items-center justify-center rounded bg-gray-100 text-xs text-gray-400">none</div>}
            <div>
              <div className="text-sm font-semibold">{key === 'logo_path' ? 'School Logo' : 'Hero Banner'}</div>
              <label className="btn-outline mt-2 flex cursor-pointer items-center gap-1 text-xs">
                <ImagePlus size={14} /> Upload
                <input type="file" accept="image/*" className="hidden"
                  onChange={e => e.target.files?.[0] && setAsset(key, e.target.files[0])} />
              </label>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-400">Below: all site settings (key/value per language). Use keys like school_name, phone, address, eiin.</p>
    </div>
  );
}
