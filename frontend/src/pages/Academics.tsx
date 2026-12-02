import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get } from '../services/api';

export default function Academics() {
  const { lang, t } = useLang();
  const [classes, setClasses] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);

  useEffect(() => {
    get('/public/classes').then(setClasses).catch(() => {});
    get('/public/sessions').then(setSessions).catch(() => {});
    get('/public/subjects').then(setSubjects).catch(() => {});
  }, []);

  const GROUP_ORDER: Record<string, number> = { GENERAL: 0, COMMON: 1, SCIENCE: 2, ARTS: 3, OPTIONAL: 4 };
  const uniqueSubjects = [...new Map(subjects.map(s => [s.NAME_EN, s])).values()]
    .sort((a, b) => (GROUP_ORDER[a.GROUP_NAME || 'GENERAL'] ?? 9) - (GROUP_ORDER[b.GROUP_NAME || 'GENERAL'] ?? 9) || a.NAME_EN.localeCompare(b.NAME_EN));
  const groupLabel = (g?: string) => ({ GENERAL: 'General', COMMON: 'Common', SCIENCE: 'Science', ARTS: 'Arts', OPTIONAL: 'Optional' } as any)[g || 'GENERAL'] || g || 'General';

  return (
    <div>
      <h1 className="page-title mb-6">{t('academics')}</h1>
      <h2 className="mb-3 text-lg font-bold text-brand-blue-dark">{t('classes')}</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {classes.map(c => (
          <div key={c.CLASS_ID} className="card p-4 text-center">
            <div className="text-2xl font-bold text-brand-blue">{c.NAME_EN}</div>
            {c.NAME_BN && <div className="text-sm text-gray-500">{c.NAME_BN}</div>}
          </div>
        ))}
      </div>
      <h2 className="mb-3 text-lg font-bold text-brand-blue-dark">Academic Sessions</h2>
      <div className="mb-8 flex flex-wrap gap-2">
        {sessions.map(s => (
          <span key={s.SESSION_ID} className={`rounded-full px-4 py-1 text-sm font-medium ${s.IS_CURRENT === 1 ? 'bg-brand-green text-white' : 'bg-gray-100'}`}>
            {s.SESSION_NAME}{s.IS_CURRENT === 1 ? ' (Current)' : ''}
          </span>
        ))}
      </div>
      <h2 className="mb-3 text-lg font-bold text-brand-blue-dark">Subjects</h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left"><tr><th className="p-3">Subject</th><th className="p-3">বাংলা</th><th className="p-3">Group</th><th className="p-3">Code</th></tr></thead>
          <tbody>
            {uniqueSubjects.map(s => (
              <tr key={s.SUBJECT_ID} className="border-t">
                <td className="p-3">{s.NAME_EN}</td>
                <td className="p-3 bn">{s.NAME_BN}</td>
                <td className="p-3 text-xs text-gray-500">{groupLabel(s.GROUP_NAME)}{s.IS_OPTIONAL ? ' (optional)' : ''}</td>
                <td className="p-3">{s.CODE}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
