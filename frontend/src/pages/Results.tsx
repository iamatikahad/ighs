import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get } from '../services/api';

export default function Results() {
  const { t } = useLang();
  const [sessions, setSessions] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [form, setForm] = useState({ sessionId: '', examId: '', classId: '', studentId: '', rollNumber: '' });
  const [results, setResults] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    get('/public/sessions').then(setSessions).catch(() => {});
    get('/public/classes').then(setClasses).catch(() => {});
    get('/public/examinations').then(setExams).catch(() => {});
  }, []);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setResults(null);
    try {
      const params: any = {};
      for (const [k, v] of Object.entries(form)) if (v) params[k] = v;
      if (!Object.keys(params).length) { setError('Provide at least one search criterion'); setLoading(false); return; }
      const data = await get('/public/results', params);
      setResults(data);
    } catch { setError('Search failed'); }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="page-title mb-6">{t('results')}</h1>
      <form onSubmit={search} className="card mb-6 grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="label">Academic Session</label>
          <select className="input" value={form.sessionId} onChange={e => setForm({ ...form, sessionId: e.target.value })}>
            <option value="">All</option>
            {sessions.map(s => <option key={s.SESSION_ID} value={s.SESSION_ID}>{s.SESSION_NAME}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Examination</label>
          <select className="input" value={form.examId} onChange={e => setForm({ ...form, examId: e.target.value })}>
            <option value="">All</option>
            {exams.map(x => <option key={x.EXAM_ID} value={x.EXAM_ID}>{x.NAME_EN}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Class</label>
          <select className="input" value={form.classId} onChange={e => setForm({ ...form, classId: e.target.value })}>
            <option value="">All</option>
            {classes.map(c => <option key={c.CLASS_ID} value={c.CLASS_ID}>{c.NAME_EN}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Student ID</label>
          <input className="input" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} />
        </div>
        <div>
          <label className="label">Roll Number</label>
          <input className="input" value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} />
        </div>
        <div className="flex items-end">
          <button className="btn-primary w-full" disabled={loading}>{loading ? '…' : t('search')}</button>
        </div>
      </form>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {results && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="p-3">Student</th><th className="p-3">ID</th><th className="p-3">Roll</th>
                <th className="p-3">Class</th><th className="p-3">Subject</th><th className="p-3">Marks</th><th className="p-3">Grade</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}
              {results.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="p-3">{r.STUDENT_NAME}</td>
                  <td className="p-3">{r.STUDENT_ID}</td>
                  <td className="p-3">{r.ROLL_NUMBER}</td>
                  <td className="p-3">{r.CLASS_NAME}</td>
                  <td className="p-3">{r.SUBJECT_EN}</td>
                  <td className="p-3">{r.MARKS}</td>
                  <td className="p-3 font-semibold">{r.GRADE}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
