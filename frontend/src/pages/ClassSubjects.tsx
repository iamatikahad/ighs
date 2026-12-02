import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { get } from '../services/api';
import { ArrowLeft, BookOpen } from 'lucide-react';

const GROUP_LABEL: Record<string, string> = {
  GENERAL: 'General Subjects', COMMON: 'Common Subjects', SCIENCE: 'Science Group', ARTS: 'Arts/Humanities Group', OPTIONAL: 'Optional Subject',
};

export default function ClassSubjects() {
  const { classId } = useParams();
  const [cls, setCls] = useState<any>(null);
  const [subs, setSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      get<any[]>(`/public/classes`).then(r => (r || []).find((c: any) => String(c.CLASS_ID) === classId) || null),
      get<any[]>(`/public/subjects?classId=${classId}`),
    ]).then(([c, s]) => { setCls(c); setSubs(s || []); }).finally(() => setLoading(false));
  }, [classId]);

  const groups = [...new Set(subs.map(s => s.GROUP_NAME || 'GENERAL'))];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-blue"><ArrowLeft size={15} /> Back</Link>
      <div className="text-center">
        <h1 className="page-title">{cls ? (cls.NAME_BN || cls.NAME_EN) : 'Class'} — Subjects</h1>
        {cls?.NAME_EN && cls.NAME_BN && <p className="mt-1 text-sm text-gray-500">{cls.NAME_EN}</p>}
      </div>
      {loading ? <p className="py-10 text-center text-gray-400">Loading…</p> : subs.length === 0 ? (
        <div className="card p-10 text-center text-gray-500">No subjects found for this class.</div>
      ) : (
        groups.map(g => (
          <section key={g} className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-bold text-brand-blue-dark"><BookOpen size={18} className="text-brand-blue" /> {GROUP_LABEL[g] || g}</h2>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {subs.filter(s => (s.GROUP_NAME || 'GENERAL') === g).map(s => (
                <div key={s.SUBJECT_ID} className={`rounded-lg border p-3 text-sm ${s.IS_OPTIONAL ? 'border-brand-gold bg-brand-gold/10' : 'border-mist bg-gray-50'}`}>
                  <div className="font-medium text-ink">{s.NAME_BN || s.NAME_EN}</div>
                  {s.NAME_BN && <div className="text-xs text-gray-400">{s.NAME_EN}</div>}
                  {s.IS_OPTIONAL ? <div className="mt-1 text-[10px] font-semibold uppercase text-brand-gold-dark">Optional — choose ONE</div> : null}
                </div>
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
