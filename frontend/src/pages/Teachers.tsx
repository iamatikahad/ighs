import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { get, assetUrl } from '../services/api';
import { Phone, Mail } from 'lucide-react';

function PersonCard({ p, idKey, extra }: { p: any; idKey: string; extra?: string }) {
  return (
    <div className="card card-hover flex items-center gap-5 p-6">
      {p.PHOTO_PATH
        ? <img src={assetUrl(p.PHOTO_PATH)} className="h-24 w-24 shrink-0 rounded-2xl border-2 border-brand-gold-light object-cover" alt="" />
        : <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-brand-blue text-3xl font-bold text-white">{(p.NAME_EN || '?')[0]}</div>}
      <div className="min-w-0">
        <div className="text-lg font-bold text-gray-900">{p.NAME_EN}</div>
        {p.NAME_BN && <div className="text-sm text-gray-500">{p.NAME_BN}</div>}
        <div className="text-sm font-medium text-brand-blue">{p.DESIGNATION || extra}</div>
        {p.QUALIFICATION && <div className="text-xs text-gray-400">{p.QUALIFICATION}</div>}
        {(p.PHONE || p.EMAIL) && (
          <div className="mt-2 space-y-1 text-xs text-gray-600">
            {p.PHONE && <div className="flex items-center gap-1.5"><Phone size={12} className="text-brand-blue" />{p.PHONE}</div>}
            {p.EMAIL && <div className="flex items-center gap-1.5"><Mail size={12} className="text-brand-blue" /><span className="truncate">{p.EMAIL}</span></div>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Teachers() {
  const { t } = useLang();
  const [teachers, setTeachers] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'teachers' | 'staff'>(params.get('tab') === 'staff' ? 'staff' : 'teachers');

  useEffect(() => {
    get('/public/teachers').then(setTeachers).catch(() => {});
    get('/public/staff').then(setStaff).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="page-title mb-6">{t('teachers')}</h1>
      <div className="mb-6 flex gap-2">
        <button onClick={() => setTab('teachers')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === 'teachers' ? 'bg-brand-blue text-white' : 'bg-gray-100'}`}>Teachers</button>
        <button onClick={() => setTab('staff')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === 'staff' ? 'bg-brand-blue text-white' : 'bg-gray-100'}`}>Staff</button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(tab === 'teachers' ? teachers : staff).map(p => (
          <PersonCard key={p.TEACHER_ID || p.STAFF_ID} p={p} idKey={tab === 'teachers' ? 'TEACHER_ID' : 'STAFF_ID'} />
        ))}
      </div>
      {(tab === 'teachers' ? teachers : staff).length === 0 && <p className="text-gray-500">{t('noData')}</p>}
    </div>
  );
}
