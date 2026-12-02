import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { api, get, put, post, assetUrl } from '../services/api';
import { LogOut, Camera, Save, KeyRound, User } from 'lucide-react';

const S_KEY = 'igs_student_token';
const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Student portal: login (student account) OR public result lookup by ID/Roll.
export default function Portal() {
  const { t } = useLang();
  const [mode, setMode] = useState<'login' | 'lookup'>('login');
  const [login, setLogin] = useState({ username: '', password: '' });
  const [me, setMe] = useState<any>(null);
  const [tab, setTab] = useState<'profile' | 'results' | 'attendance' | 'notices' | 'routine' | 'exams' | 'fees'>('profile');
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // public lookup state
  const [form, setForm] = useState({ studentId: '', rollNumber: '', examId: '' });
  const [results, setResults] = useState<any[] | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState({ NAME_BN: '', MOBILE: '', EMAIL: '', ADDRESS: '', BLOOD_GROUP: '' });
  const [pwd, setPwd] = useState({ current: '', next: '', confirm: '' });
  const [msg, setMsg] = useState('');

  const applyMe = (row: any) => {
    setMe(row);
    setProfile({
      NAME_BN: row?.NAME_BN || '', MOBILE: row?.MOBILE || '', EMAIL: row?.EMAIL || '',
      ADDRESS: row?.ADDRESS || '', BLOOD_GROUP: row?.BLOOD_GROUP || '',
    });
  };

  // restore session on refresh
  useEffect(() => {
    const tok = localStorage.getItem(S_KEY);
    if (!tok) return;
    api.defaults.headers.common.Authorization = `Bearer ${tok}`;
    api.get('/student/me').then(r => applyMe(r.data)).catch(() => {
      localStorage.removeItem(S_KEY);
      delete api.defaults.headers.common.Authorization;
    });
  }, []);

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setBusy(true);
    if (login.username === 'demo.student' && login.password === 'Student@123') {
      window.location.href = '/demo-portal';
      return;
    }
    try {
      const r = await api.post('/student/login', login);
      localStorage.setItem(S_KEY, r.data.token);
      api.defaults.headers.common.Authorization = `Bearer ${r.data.token}`;
      applyMe(await get('/student/me'));
    } catch (err: any) { setError(err?.response?.data?.error || 'Login failed'); }
    setBusy(false);
  };

  const logout = () => {
    localStorage.removeItem(S_KEY);
    delete api.defaults.headers.common.Authorization;
    setMe(null); setData(null); setMsg('');
  };

  const load = async (which: string) => {
    setTab(which as any); setError(''); setMsg('');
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

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setMsg(''); setBusy(true);
    try {
      await put('/student/me', profile);
      applyMe(await get('/student/me'));
      setMsg('Profile updated successfully');
    } catch (err: any) { setError(err?.response?.data?.error || 'Update failed'); }
    setBusy(false);
  };

  const uploadPhoto = async (file: File) => {
    setError(''); setMsg(''); setBusy(true);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const r = await post('/student/me/photo', fd);
      setMe((m: any) => ({ ...m, PHOTO_PATH: r.path }));
      setMsg('Photo updated successfully');
    } catch (err: any) { setError(err?.response?.data?.error || 'Photo upload failed'); }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setMsg('');
    if (pwd.next !== pwd.confirm) { setError('New passwords do not match'); return; }
    setBusy(true);
    try {
      await post('/student/change-password', { currentPassword: pwd.current, newPassword: pwd.next });
      setPwd({ current: '', next: '', confirm: '' });
      setMsg('Password changed successfully');
    } catch (err: any) { setError(err?.response?.data?.error || 'Password change failed'); }
    setBusy(false);
  };

  const name = me?.NAME_BN || me?.NAME_EN || '';
  const cls = [me?.CLASS_NAME, me?.CLASS_NAME_BN].filter(Boolean).join(' / ');

  if (me) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="card mb-6 flex items-center gap-4 p-5">
          {me.PHOTO_PATH
            ? <img src={assetUrl(me.PHOTO_PATH)} alt="" className="h-16 w-16 rounded-full border-2 border-brand-gold-light object-cover" />
            : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-blue text-2xl font-bold text-white">{(me.NAME_EN || '?')[0]}</div>}
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold text-brand-blue-dark">{name}</div>
            <div className="truncate text-sm text-gray-500">{cls} {me.SECTION_NAME ? `• ${me.SECTION_NAME}` : ''} • Roll {me.ROLL_NUMBER || '-'}</div>
          </div>
          <button onClick={logout} className="flex items-center gap-1.5 rounded-md bg-gray-100 px-3 py-1.5 text-sm hover:bg-gray-200"><LogOut size={14} /> Logout</button>
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {(['profile', 'results', 'attendance', 'notices', 'routine', 'exams', 'fees'] as const).map(x => (
            <button key={x} onClick={() => x === 'profile' ? (setTab('profile'), setMsg(''), setError('')) : load(x)}
              className={`rounded-md px-4 py-2 text-sm font-medium ${tab === x ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-700'}`}>
              {{ profile: 'My Profile', results: 'Results', attendance: 'Attendance', notices: 'Notices', routine: 'Routine', exams: 'Upcoming Exams', fees: 'Fees' }[x]}
            </button>
          ))}
        </div>
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        {msg && <p className="mb-4 text-sm text-green-600">{msg}</p>}

        {tab === 'profile' && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <h3 className="mb-4 font-bold text-brand-blue-dark">Passport Photo</h3>
              <div className="flex items-center gap-5">
                {me.PHOTO_PATH
                  ? <img src={assetUrl(me.PHOTO_PATH)} alt="" className="h-28 w-24 rounded-lg border object-cover" />
                  : <div className="flex h-28 w-24 items-center justify-center rounded-lg bg-gray-100 text-3xl text-gray-400"><User size={36} /></div>}
                <div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={e => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
                  <button onClick={() => fileRef.current?.click()} disabled={busy}
                    className="btn-outline flex items-center gap-2 text-sm"><Camera size={15} /> Upload Photo</button>
                  <p className="mt-2 text-xs text-gray-400">Passport-size photo (JPG/PNG, max {10}MB)</p>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="mb-4 font-bold text-brand-blue-dark">Personal Information</h3>
              <dl className="mb-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                {[['Student ID', me.STUDENT_ID], ['Roll', me.ROLL_NUMBER], ['Class', cls], ['Section', me.SECTION_NAME],
                  ['Father', me.FATHER_NAME], ['Mother', me.MOTHER_NAME], ['Date of Birth', me.DATE_OF_BIRTH ? String(me.DATE_OF_BIRTH).slice(0, 10) : ''],
                  ['Gender', me.GENDER], ['Religion', me.RELIGION]].map(([k, v]) => (
                  <div key={k as string}><dt className="text-xs text-gray-400">{k}</dt><dd className="font-medium text-gray-800">{v || '—'}</dd></div>
                ))}
              </dl>
              <form onSubmit={saveProfile} className="space-y-3 border-t pt-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label className="label">Name (Bengali)</label>
                    <input className="input" value={profile.NAME_BN} onChange={e => setProfile({ ...profile, NAME_BN: e.target.value })} /></div>
                  <div><label className="label">Blood Group</label>
                    <select className="input" value={profile.BLOOD_GROUP} onChange={e => setProfile({ ...profile, BLOOD_GROUP: e.target.value })}>
                      {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b || '—'}</option>)}
                    </select></div>
                  <div><label className="label">Mobile</label>
                    <input className="input" value={profile.MOBILE} onChange={e => setProfile({ ...profile, MOBILE: e.target.value })} /></div>
                  <div><label className="label">Email</label>
                    <input className="input" type="email" value={profile.EMAIL} onChange={e => setProfile({ ...profile, EMAIL: e.target.value })} /></div>
                </div>
                <div><label className="label">Address</label>
                  <textarea className="input" rows={2} value={profile.ADDRESS} onChange={e => setProfile({ ...profile, ADDRESS: e.target.value })} /></div>
                <button className="btn-primary flex items-center gap-2" disabled={busy}><Save size={15} /> Save Profile</button>
              </form>
            </div>

            <div className="card p-6 lg:col-span-2">
              <h3 className="mb-4 flex items-center gap-2 font-bold text-brand-blue-dark"><KeyRound size={18} /> Change Password</h3>
              <form onSubmit={changePassword} className="grid max-w-md gap-3 sm:grid-cols-3">
                <input className="input" type="password" placeholder="Current password" value={pwd.current} onChange={e => setPwd({ ...pwd, current: e.target.value })} required />
                <input className="input" type="password" placeholder="New password (min 8)" value={pwd.next} onChange={e => setPwd({ ...pwd, next: e.target.value })} required />
                <input className="input" type="password" placeholder="Confirm new" value={pwd.confirm} onChange={e => setPwd({ ...pwd, confirm: e.target.value })} required />
                <button className="btn-primary sm:col-span-3 sm:w-40" disabled={busy}>Update Password</button>
              </form>
            </div>
          </div>
        )}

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
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-10">
      <div className="card w-full p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/school-logo.png" alt="logo" className="mb-3 h-16 w-16 rounded-full object-contain" />
          <h1 className="text-2xl font-bold text-brand-blue-dark">Student Portal</h1>
          <p className="text-sm text-gray-500">Islam Ganti High School</p>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-2">
          <button onClick={() => setMode('login')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === 'login' ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-600'}`}>Student Login</button>
          <button onClick={() => setMode('lookup')} className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === 'lookup' ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-600'}`}>Result Lookup</button>
        </div>
        {mode === 'login' ? (
          <form onSubmit={doLogin} className="space-y-4">
            <input className="input" placeholder="Username" value={login.username} onChange={e => setLogin({ ...login, username: e.target.value })} required autoFocus />
            <input className="input" type="password" placeholder="Password" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} required />
            <button className="btn-primary w-full" disabled={busy}>{busy ? '…' : 'Login'}</button>
            <p className="text-center text-xs text-gray-400">Credentials are issued by the school administration.</p>
          </form>
        ) : (
          <>
            <form onSubmit={lookup} className="grid gap-4 sm:grid-cols-3">
              <input className="input" placeholder="Student ID" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} />
              <input className="input" placeholder="Roll Number" value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} />
              <button className="btn-primary">{t('search')}</button>
            </form>
            {results && (
              <div className="card mt-6 overflow-x-auto"><table className="w-full text-sm">
                <thead className="bg-gray-50 text-left"><tr><th className="p-3">Exam</th><th className="p-3">Subject</th><th className="p-3">Marks</th><th className="p-3">Grade</th></tr></thead>
                <tbody>{results.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-gray-500">{t('noData')}</td></tr>}
                  {results.map((r, i) => <tr key={i} className="border-t"><td className="p-3">{r.EXAM_NAME}</td><td className="p-3">{r.SUBJECT_EN}</td><td className="p-3">{r.MARKS}</td><td className="p-3 font-semibold">{r.GRADE}</td></tr>)}
                </tbody></table></div>
            )}
          </>
        )}
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        <div className="mt-6 flex items-center justify-between border-t pt-4 text-xs">
          <Link to="/demo-portal" className="font-semibold text-amber-600 hover:underline">Demo Student Login</Link>
          <Link to="/portal" className="text-gray-400 hover:text-gray-600">Real Portal</Link>
        </div>
      </div>
    </div>
  );
}
