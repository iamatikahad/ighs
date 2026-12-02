import { useEffect, useState, useCallback } from 'react';
import { get, post, del, put, assetUrl } from '../services/api';
import { uploadFile } from '../services/api';
import { Plus, Trash2, X, Upload, Images } from 'lucide-react';

export default function GalleriesAdmin() {
  const [galleries, setGalleries] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [images, setImages] = useState<Record<number, any[]>>({});
  const [newGallery, setNewGallery] = useState(false);
  const [gForm, setGForm] = useState({ TITLE_EN: '', TITLE_BN: '', DESCRIPTION: '' });
  const [imgForm, setImgForm] = useState<Record<number, any>>({});
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(() => {
    get('/admin/galleries', { limit: 100 }).then((r: any) => setGalleries(r.data)).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const toggle = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!images[id]) {
      const imgs = await get(`/admin/galleries/${id}/images`).catch(() => []);
      setImages(m => ({ ...m, [id]: imgs }));
    }
  };

  const createGallery = async () => {
    await post('/admin/galleries', gForm);
    setNewGallery(false); setGForm({ TITLE_EN: '', TITLE_BN: '', DESCRIPTION: '' }); load();
  };
  const deleteGallery = async (id: number) => {
    if (confirm('Delete gallery and all its images?')) { await del(`/admin/galleries/${id}`); load(); }
  };

  const addImage = async (galleryId: number) => {
    const f = imgForm[galleryId];
    if (!f?.IMAGE_PATH) return alert('Upload an image first');
    await post(`/admin/galleries/${galleryId}/images`, {
      imagePath: f.IMAGE_PATH, captionEn: f.CAPTION_EN, captionBn: f.CAPTION_BN, sortOrder: 0,
    });
    const imgs = await get(`/admin/galleries/${galleryId}/images`);
    setImages(m => ({ ...m, [galleryId]: imgs }));
    setImgForm(m => ({ ...m, [galleryId]: {} })); setFile(null);
  };

  const deleteImage = async (imageId: number, galleryId: number) => {
    await del(`/admin/gallery-images/${imageId}`);
    const imgs = await get(`/admin/galleries/${galleryId}/images`);
    setImages(m => ({ ...m, [galleryId]: imgs }));
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Photo Galleries</h1>
        <button onClick={() => setNewGallery(true)} className="btn-primary flex items-center gap-1 text-sm"><Plus size={16} /> New Gallery</button>
      </div>

      <div className="space-y-3">
        {galleries.map(g => (
          <div key={g.GALLERY_ID} className="card">
            <div className="flex items-center justify-between p-4">
              <button onClick={() => toggle(g.GALLERY_ID)} className="flex items-center gap-2 font-semibold text-brand-blue">
                <Images size={18} /> {g.TITLE_EN}
              </button>
              <button onClick={() => deleteGallery(g.GALLERY_ID)} className="text-red-600"><Trash2 size={16} /></button>
            </div>
            {expanded === g.GALLERY_ID && (
              <div className="border-t p-4">
                <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(images[g.GALLERY_ID] || []).map((img: any) => (
                    <div key={img.IMAGE_ID} className="relative">
                      <img src={assetUrl(img.IMAGE_PATH)} className="h-28 w-full rounded object-cover" alt="" />
                      <button onClick={() => deleteImage(img.IMAGE_ID, g.GALLERY_ID)}
                        className="absolute right-1 top-1 rounded bg-red-600 p-1 text-white"><Trash2 size={12} /></button>
                      <div className="mt-1 truncate text-xs text-gray-500">{img.CAPTION_EN}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-end gap-2">
                  <input type="file" accept="image/*" className="input max-w-xs text-xs"
                    onChange={async e => {
                      const f = e.target.files?.[0]; if (!f) return;
                      const res = await uploadFile(f);
                      setImgForm(m => ({ ...m, [g.GALLERY_ID]: { ...(m[g.GALLERY_ID] || {}), IMAGE_PATH: res.path } }));
                      setFile(f);
                    }} />
                  <input className="input w-40 text-xs" placeholder="Caption EN"
                    value={imgForm[g.GALLERY_ID]?.CAPTION_EN || ''}
                    onChange={e => setImgForm(m => ({ ...m, [g.GALLERY_ID]: { ...(m[g.GALLERY_ID] || {}), CAPTION_EN: e.target.value } }))} />
                  <input className="input w-40 text-xs" placeholder="Caption BN"
                    value={imgForm[g.GALLERY_ID]?.CAPTION_BN || ''}
                    onChange={e => setImgForm(m => ({ ...m, [g.GALLERY_ID]: { ...(m[g.GALLERY_ID] || {}), CAPTION_BN: e.target.value } }))} />
                  <button onClick={() => addImage(g.GALLERY_ID)} className="btn-primary flex items-center gap-1 text-xs"><Upload size={14} /> Add</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {newGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setNewGallery(false)}>
          <div className="w-full max-w-md rounded-xl bg-white p-6" onClick={e => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold">New Gallery</h2>
              <button onClick={() => setNewGallery(false)}><X /></button>
            </div>
            <div className="space-y-3">
              <input className="input" placeholder="Title (EN) *" value={gForm.TITLE_EN} onChange={e => setGForm({ ...gForm, TITLE_EN: e.target.value })} />
              <input className="input" placeholder="Title (BN)" value={gForm.TITLE_BN} onChange={e => setGForm({ ...gForm, TITLE_BN: e.target.value })} />
              <textarea className="input" rows={3} placeholder="Description" value={gForm.DESCRIPTION} onChange={e => setGForm({ ...gForm, DESCRIPTION: e.target.value })} />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setNewGallery(false)} className="btn-outline">Cancel</button>
              <button onClick={createGallery} className="btn-primary">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
