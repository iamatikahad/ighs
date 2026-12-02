import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { api, get } from '../services/api';

const S_KEY = 'igs_student_token';

// Student portal: login (student account) OR public result lookup by ID/Roll.
export default function Portal() {
  const { t } = useLang();
  const [mode, setMode] = useState<'login' | 'lookup'>('login');
  const [login, setLogin] = useState({ username: '', password: '' });
  const [student, setStudent] = useState<any>(null);
  const [tab, setTab] = useState<'results' | 'attendance' | 'notices' | 'routine' | 'exams' | 'fees'>('results');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  // public lookup state
  const [form, setForm] = useState({ studentId: '', rollNumber: '', examId: '' });
  const [results, setResults] = useState<any[] | null>(null);

  // restore session
  useEffect(() => {
    const tok = localStorage.getItem(S_KEY);
    if (tok) api.defaults.headers.common.Authorization = `Bearer ${tok}`;
  }, []);

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (login.username === 'demo.student' && login.password === 'Student@123') {
      window.location.href = '/demo-portal';
      return;
    }
    try {
      const r = await api.post('/student/login', login);
      localStorage.setItem(S_KEY, r.data.token);
      api.defaults.headers.common.Authorization = `Bearer ${r.data.token}`;
      setStudent(r.data.student);
      load('results');
    } catch (err: any) { setError(err?.response?.data?.error || 'Login failed'); }
  };

  const logout = () => { localStorage.removeItem(S_KEY); delete api.defaults.headers.common.Authorization; setStudent(null); setData(null); };

  const load = async (which: string) => {
    setTab(which as any); setError('');
    try {
      if (which === 'results') setData(await get('/student/results'));
      else if (which === 'attendance') setData(await get('/student/attendance'));
      else if (which === 'routine') setData(await get('/student/routine'));
      else if (which === 'exams') setData(await get('/student/upcoming-exams'));
      else if (which === 'fees') setData(await get('/student/fees'));
      else setData(await get('/student/notices'));
    } catch (err: any) { setError(err?.response?.data?.error || 'Failed to load'); }
  };

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    const params: any = {};
    if (form.studentId) params.studentId = form.studentId;
    if (form.rollNumber) params.rollNumber = form.rollNumber;
    if (form.examId) params.examId = form.examId;
    if (!params.studentId && !params.rollNumber) { setError('Enter Student ID or Roll Number'); return; }
    try { setResults(await get('/public/results', params)); }
    catch { setError('Lookup failed'); }
  };

  if (student) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="card mb-6 flex items-center justify-between p-5">
          <div>
            <div className="text-lg font-bold text-brand-blue-dark">{student.name}</div>
            <div className="text-sm text-gray-500">{student.className}{student.classNameBn ? ` / ${student.classNameBn}` : ''} {student.section ? `• ${student.section}` : ''} • Roll {student.roll || '-'}</div>
          </div>
          <button onClick={logout} className="rounded-md bg-gray-100 px-3 py-1.5 text-sm hover:bg-gray-200">Logout</button>
        </div>
        <div className="mb-4 flex gap-2">
          {(['results', 'attendance', 'notices', 'routine', 'exams', 'fees'] as const).map(x => (
            <button key={x} onClick={() => load(x)} className={`rounded-md px-4 py-2 text-sm font-medium ${tab === x ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-700'}`}>
              {{ results: 'Results', attendance: 'Attendance', notices: 'Notices', routine: 'Routine', exams: 'Upcoming Exams', fees: 'Fees' }[x]}
            </button>
          ))}
        </div>
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        {tab === 'results' && Array.isArray(data) && (
          <div className="card overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-gray-50 text-left"><tr><th className="p-3">Exam</th><th className="p-3">Subject</th><th className="p-3">Marks</th><th className="p-3">Grade</th></tr></thead>
            <tbody>{data.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}
              {data.map((r, i) => <tr key={i} className="border-t"><td className="p-3">{r.EXAM_NAME}</td><td className="p-3">{r.SUBJECT_EN}</td><td className="p-3">{r.MARKS}</td><td className="p-3 font-semibold">{r.GRADE}</td></tr>)}
            </tbody></table></div>
        )}
        {tab === 'attendance' && data && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[['Total', data.summary?.TOTAL], ['Present', data.summary?.PRESENT], ['Absent', data.summary?.ABSENT]].map(([k, v]) => (
                <div key={k as string} className="card p-4 text-center"><div className="text-2xl font-bold text-brand-blue-dark">{v ?? 0}</div><div className="text-xs text-gray-500">{k}</div></div>
              ))}
            </div>
            <div className="card overflow-x-auto"><table className="w-full text-sm">
              <thead className="bg-gray-50 text-left"><tr><th className="p-3">Date</th><th className="p-3">Status</th><th className="p-3">Remarks</th></tr></thead>
              <tbody>{(data.records || []).map((r: any, i: number) => <tr key={i} className="border-t"><td className="p-3">{String(r.ATTENDANCE_DATE).slice(0, 10)}</td><td className="p-3">{r.STATUS}</td><td className="p-3">{r.REMARKS}</td></tr>)}</tbody>
            </table></div>
          </div>
        )}
        {tab === 'routine' && Array.isArray(data) && (
          <div className="card overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-gray-50 text-left"><tr><th className="p-3">Day</th><th className="p-3">Period</th><th className="p-3">Subject</th><th className="p-3">Teacher</th><th className="p-3">Time</th><th className="p-3">Room</th></tr></thead>
            <tbody>{data.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}
              {data.map((r: any, i: number) => <tr key={i} className="border-t"><td className="p-3">{r.DAY_OF_WEEK}</td><td className="p-3">{r.PERIOD}</td><td className="p-3">{r.SUBJECT_NAME || r.SUBJECT_NAME_BN || '-'}</td><td className="p-3">{r.TEACHER_NAME || '-'}</td><td className="p-3">{r.START_TIME || ''}{r.END_TIME ? ` - ${r.END_TIME}` : ''}</td><td className="p-3">{r.ROOM || '-'}</td></tr>)}
            </tbody></table></div>
        )}
        {tab === 'exams' && Array.isArray(data) && (
          <div className="card overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-gray-50 text-left"><tr><th className="p-3">Exam</th><th className="p-3">Date</th></tr></thead>
            <tbody>{data.length === 0 && <tr><td colSpan={2} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}
              {data.map((r: any) => <tr key={r.EXAM_ID} className="border-t"><td className="p-3">{r.NAME_EN}</td><td className="p-3">{String(r.EXAM_DATE).slice(0, 10)}</td></tr>)}
            </tbody></table></div>
        )}
        {tab === 'fees' && data && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              {[['Total Fee', data.summary?.total], ['Paid', data.summary?.paid], ['Due', data.summary?.due]].map(([k, v]) => (
                <div key={k as string} className="card p-4 text-center"><div className="text-xl font-bold text-brand-blue-dark">৳{v ?? 0}</div><div className="text-xs text-gray-500">{k}</div></div>
              ))}
            </div>
            <div className="card overflow-x-auto"><table className="w-full text-sm">
              <thead className="bg-gray-50 text-left"><tr><th className="p-3">Fee</th><th className="p-3">Type</th><th className="p-3">Amount</th><th className="p-3">Due Date</th></tr></thead>
              <tbody>{(data.definitions || []).map((f: any) => <tr key={f.FEE_ID} className="border-t"><td className="p-3">{f.NAME_EN}</td><td className="p-3">{f.FEE_TYPE}</td><td className="p-3">৳{Number(f.AMOUNT) - Number(f.DISCOUNT || 0)}</td><td className="p-3">{f.DUE_DATE ? String(f.DUE_DATE).slice(0, 10) : '-'}</td></tr>)}
                {(data.definitions || []).length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}</tbody></table></div>
            <div className="card overflow-x-auto"><table className="w-full text-sm">
              <thead className="bg-gray-50 text-left"><tr><th className="p-3">Ref</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Date</th><th className="p-3">Status</th></tr></thead>
              <tbody>{(data.payments || []).map((p: any) => <tr key={p.PAYMENT_ID} className="border-t"><td className="p-3">{p.TRANSACTION_REF}</td><td className="p-3">৳{p.AMOUNT}</td><td className="p-3">{p.METHOD}</td><td className="p-3">{String(p.PAID_DATE).slice(0, 10)}</td><td className="p-3">{p.STATUS}</td></tr>)}
                {(data.payments || []).length === 0 && <tr><td colSpan={5} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}</tbody></table></div>
          </div>
        )}
        {tab === 'notices' && Array.isArray(data) && (
          <div className="space-y-3">{data.map((n: any) => (
            <div key={n.NOTICE_ID} className="card p-4"><div className="font-medium">{n.TITLE_EN}</div><div className="text-xs text-gray-400">{String(n.PUBLISH_DATE || '').slice(0, 10)}</div></div>
          ))}</div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex justify-end">
        <Link to="/demo-portal" className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100">Demo Student Login</Link>
      </div>
      <h1 className="page-title mb-2">{t('portal')}</h1>
      <div className="mb-6 flex gap-2">
        <button onClick={() => setMode('login')} className={`rounded-md px-4 py-2 text-sm ${mode === 'login' ? 'bg-brand-blue text-white' : 'bg-gray-100'}`}>Student Login</button>
        <button onClick={() => setMode('lookup')} className={`rounded-md px-4 py-2 text-sm ${mode === 'lookup' ? 'bg-brand-blue text-white' : 'bg-gray-100'}`}>Result Lookup</button>
      </div>
      {mode === 'login' ? (
        <form onSubmit={doLogin} className="card space-y-4 p-6">
          <input className="input" placeholder="Username" value={login.username} onChange={e => setLogin({ ...login, username: e.target.value })} required />
          <input className="input" type="password" placeholder="Password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} required />
          <button className="btn-primary w-full">Login</button>
          <p className="text-xs text-gray-400">Credentials are issued by the school administration.</p>
        </form>
      ) : (
        <>
          <form onSubmit={lookup} className="card mb-6 grid gap-4 p-6 sm:grid-cols-3">
            <input className="input" placeholder="Student ID" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} />
            <input className="input" placeholder="Roll Number" value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} />
            <button className="btn-primary">{t('search')}</button>
          </form>
          {results && (
            <div className="card overflow-x-auto"><table className="w-full text-sm">
              <thead className="bg-gray-50 text-left"><tr><th className="p-3">Exam</th><th className="p-3">Subject</th><th className="p-3">Marks</th><th className="p-3">Grade</th></tr></thead>
              <tbody>{results.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}
                {results.map((r, i) => <tr key={i} className="border-t"><td className="p-3">{r.EXAM_NAME}</td><td className="p-3">{r.SUBJECT_EN}</td><td className="p-3">{r.MARKS}</td><td className="p-3 font-semibold">{r.GRADE}</td></tr>)}
              </tbody></table></div>
          )}
        </>
      )}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
    </div>
  );
}
