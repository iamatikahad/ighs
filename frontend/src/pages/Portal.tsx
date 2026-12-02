import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../contexts/LangContext';
import { api, get, put, post, assetUrl } from '../services/api';
import {
  LogOut, Camera, Save, KeyRound, User, LayoutDashboard, FileText,
  CalendarCheck, Clock, Bell, Wallet, ChevronRight, GraduationCap, Award,
} from 'lucide-react';

const S_KEY = 'igs_student_token';
const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const MENU = [
  ['dashboard', 'Dashboard', LayoutDashboard],
  ['profile', 'My Profile', User],
  ['results', 'Results', FileText],
  ['attendance', 'Attendance', CalendarCheck],
  ['routine', 'Class Routine', Clock],
  ['exams', 'Upcoming Exams', Award],
  ['fees', 'Fees', Wallet],
  ['notices', 'Notices', Bell],
] as const;

type Tab = typeof MENU[number][0];

// Student portal: login (student account) OR public result lookup by ID/Roll.
export default function Portal() {
  const { t } = useLang();
  const [mode, setMode] = useState<'login' | 'lookup'>('login');
  const [login, setLogin] = useState({ username: '', password: '' });
  const [me, setMe] = useState<any>(null);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [data, setData] = useState<any>(null);
  const [dash, setDash] = useState<any>(null);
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
    api.get('/student/me').then(r => { applyMe(r.data); loadDash(); }).catch(() => {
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
      loadDash();
    } catch (err: any) { setError(err?.response?.data?.error || 'Login failed'); }
    setBusy(false);
  };

  const logout = () => {
    localStorage.removeItem(S_KEY);
    delete api.defaults.headers.common.Authorization;
    setMe(null); setData(null); setDash(null); setMsg('');
  };

  const loadDash = async () => {
    try {
      const [att, fees, notices, exams] = await Promise.all([
        get('/student/attendance').catch(() => null),
        get('/student/fees').catch(() => null),
        get('/student/notices').catch(() => []),
        get('/student/upcoming-exams').catch(() => []),
      ]);
      setDash({ att, fees, notices: Array.isArray(notices) ? notices : [], exams: Array.isArray(exams) ? exams : [] });
    } catch { /* dashboard is best-effort */ }
  };

  const load = async (which: Tab) => {
    setTab(which); setError(''); setMsg('');
    if (which === 'dashboard') { loadDash(); return; }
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
  const attPct = dash?.att?.summary?.TOTAL
    ? Math.round((Number(dash.att.summary.PRESENT) / Number(dash.att.summary.TOTAL)) * 100)
    : null;

  /* ---------------- Authed dashboard ---------------- */
  if (me) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 md:w-60">
          <div className="card mb-3 flex items-center gap-3 p-4">
            {me.PHOTO_PATH
              ? <img src={assetUrl(me.PHOTO_PATH)} alt="" className="h-12 w-12 rounded-full border-2 border-brand-gold-light object-cover" />
              : <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-blue text-lg font-bold text-white">{(me.NAME_EN || '?')[0]}</div>}
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-ink">{name}</div>
              <div className="truncate text-xs text-gray-400">{cls} {me.SECTION_NAME ? `• ${me.SECTION_NAME}` : ''}</div>
            </div>
          </div>
          <nav className="card flex flex-row flex-wrap gap-1 p-2 md:flex-col">
            {MENU.map(([k, label, Icon]) => (
              <button key={k} onClick={() => load(k)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${tab === k ? 'bg-brand-blue font-semibold text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'}`}>
                <Icon size={16} className="shrink-0" /> <span className="truncate">{label}</span>
                {tab === k && <ChevronRight size={14} className="ms-auto hidden md:block" />}
              </button>
            ))}
            <button onClick={logout}
              className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition hover:bg-red-50">
              <LogOut size={16} /> Logout
            </button>
          </nav>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">
          {error && <div className="card mb-4 border-l-4 border-red-500 p-3 text-sm text-red-600">{error}</div>}
          {msg && <div className="card mb-4 border-l-4 border-green-500 p-3 text-sm text-green-700">{msg}</div>}

          {tab === 'dashboard' && (
            <div className="space-y-6">
              <div className="card flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left">
                {me.PHOTO_PATH
                  ? <img src={assetUrl(me.PHOTO_PATH)} alt="" className="h-20 w-20 rounded-2xl border-2 border-brand-gold-light object-cover" />
                  : <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-blue text-3xl font-bold text-white">{(me.NAME_EN || '?')[0]}</div>}
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-ink">Welcome back, {me.NAME_EN}!</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {cls} {me.SECTION_NAME ? `• ${me.SECTION_NAME}` : ''} • Roll {me.ROLL_NUMBER || '-'} • ID {me.STUDENT_ID}
                  </p>
                  <button onClick={() => load('profile')} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-blue hover:underline">
                    Complete your profile <ChevronRight size={14} />
                  </button>
                </div>
                {attPct !== null && (
                  <div className="rounded-2xl bg-brand-blue/10 px-5 py-3 text-center">
                    <div className="text-2xl font-bold text-brand-blue">{attPct}%</div>
                    <div className="text-xs text-gray-500">Attendance</div>
                  </div>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['Attendance', attPct !== null ? `${attPct}%` : '—'],
                  ['Fee Due', dash?.fees ? `৳${dash.fees.summary?.due ?? 0}` : '—'],
                  ['Notices', String(dash?.notices?.length ?? '—')],
                  ['Upcoming Exams', String(dash?.exams?.length ?? '—')],
                ].map(([l, v]) => (
                  <button key={l} onClick={() => load(l === 'Attendance' ? 'attendance' : l === 'Fee Due' ? 'fees' : l === 'Notices' ? 'notices' : 'exams')}
                    className="card card-hover p-4 text-center">
                    <div className="text-2xl font-bold text-brand-blue">{v}</div>
                    <div className="text-xs text-gray-500">{l}</div>
                  </button>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-bold text-ink">Recent Notices</h3>
                    <button onClick={() => load('notices')} className="text-xs font-medium text-brand-blue hover:underline">View all</button>
                  </div>
                  <div className="space-y-2">
                    {(dash?.notices || []).slice(0, 4).map((n: any) => (
                      <div key={n.NOTICE_ID} className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5">
                        <Bell size={15} className="shrink-0 text-brand-blue" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{n.TITLE_EN}</div>
                          <div className="text-xs text-gray-400">{String(n.PUBLISH_DATE || '').slice(0, 10)}</div>
                        </div>
                      </div>
                    ))}
                    {!(dash?.notices || []).length && <p className="py-4 text-center text-sm text-gray-400">{t('noData')}</p>}
                  </div>
                </div>
                <div className="card p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-bold text-ink">Upcoming Exams</h3>
                    <button onClick={() => load('exams')} className="text-xs font-medium text-brand-blue hover:underline">View all</button>
                  </div>
                  <div className="space-y-2">
                    {(dash?.exams || []).slice(0, 4).map((x: any) => (
                      <div key={x.EXAM_ID} className="flex items-center gap-3 rounded-lg bg-gray-50 px-3 py-2.5">
                        <Award size={15} className="shrink-0 text-brand-green" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium">{x.NAME_EN}</div>
                          <div className="text-xs text-gray-400">{String(x.EXAM_DATE || '').slice(0, 10)}</div>
                        </div>
                      </div>
                    ))}
                    {!(dash?.exams || []).length && <p className="py-4 text-center text-sm text-gray-400">{t('noData')}</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-6">
              <div className="card relative overflow-hidden p-6">
                <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-brand-blue to-brand-green" />
                <div className="relative flex flex-col items-center gap-4 pt-8 text-center sm:flex-row sm:text-left">
                  {me.PHOTO_PATH
                    ? <img src={assetUrl(me.PHOTO_PATH)} alt="" className="h-24 w-24 rounded-2xl border-4 border-white object-cover shadow" />
                    : <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-brand-blue text-3xl font-bold text-white shadow"><User size={40} /></div>}
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-ink">{name}</h2>
                    <p className="text-sm text-gray-500">{cls} {me.SECTION_NAME ? `• ${me.SECTION_NAME}` : ''} • Roll {me.ROLL_NUMBER || '-'}</p>
                    <p className="mt-1 text-xs text-gray-400">Student ID: {me.STUDENT_ID}</p>
                  </div>
                  <div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden"
                      onChange={e => e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
                    <button onClick={() => fileRef.current?.click()} disabled={busy}
                      className="btn-primary flex items-center gap-2 text-sm"><Camera size={15} /> {me.PHOTO_PATH ? 'Change Photo' : 'Upload Photo'}</button>
                    <p className="mt-2 text-xs text-gray-400">Passport-size photo (JPG/PNG)</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="card p-6">
                  <h3 className="mb-4 font-bold text-brand-blue-dark">Academic Information</h3>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {[['Student ID', me.STUDENT_ID], ['Roll', me.ROLL_NUMBER], ['Class', cls], ['Section', me.SECTION_NAME],
                      ['Group', me.GROUP_NAME], ['Father', me.FATHER_NAME], ['Mother', me.MOTHER_NAME],
                      ['Date of Birth', me.DATE_OF_BIRTH ? String(me.DATE_OF_BIRTH).slice(0, 10) : ''],
                      ['Gender', me.GENDER], ['Religion', me.RELIGION], ['Admission Date', me.ADMISSION_DATE ? String(me.ADMISSION_DATE).slice(0, 10) : ''],
                      ['Previous School', me.PREVIOUS_SCHOOL]].map(([k, v]) => (
                      <div key={k as string} className="rounded-lg bg-gray-50 px-3 py-2">
                        <dt className="text-xs text-gray-400">{k}</dt>
                        <dd className="font-medium text-gray-800">{v || '—'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="space-y-6">
                  <div className="card p-6">
                    <h3 className="mb-4 font-bold text-brand-blue-dark">Update Contact Details</h3>
                    <form onSubmit={saveProfile} className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div><label className="label">Name (Bengali)</label>
                          <input className="input" value={profile.NAME_BN} onChange={e => setProfile({ ...profile, NAME_BN: e.target.value })} /></div>
                        <div><label className="label">Blood Group</label>
                          <select className="input" value={profile.BLOOD_GROUP} onChange={e => setProfile({ ...profile, BLOOD_GROUP: e.target.value })}>
                            {BLOOD_GROUPS.map(b => <option key={b} value={b}>{b || '— Select —'}</option>)}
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

                  <div className="card p-6">
                    <h3 className="mb-4 flex items-center gap-2 font-bold text-brand-blue-dark"><KeyRound size={18} /> Change Password</h3>
                    <form onSubmit={changePassword} className="grid gap-3 sm:grid-cols-3">
                      <input className="input" type="password" placeholder="Current password" value={pwd.current} onChange={e => setPwd({ ...pwd, current: e.target.value })} required />
                      <input className="input" type="password" placeholder="New (min 8)" value={pwd.next} onChange={e => setPwd({ ...pwd, next: e.target.value })} required />
                      <input className="input" type="password" placeholder="Confirm" value={pwd.confirm} onChange={e => setPwd({ ...pwd, confirm: e.target.value })} required />
                      <button className="btn-primary sm:col-span-3 sm:w-44" disabled={busy}>Update Password</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'results' && (
            <DataTable head={['Exam', 'Subject', 'Marks', 'Grade']}
              rows={Array.isArray(data) ? data.map((r: any, i: number) =>
                [r.EXAM_NAME, r.SUBJECT_EN, r.MARKS, <span key={i} className="font-semibold text-brand-blue-dark">{r.GRADE}</span>]) : []}
              empty={t('noData')} />
          )}

          {tab === 'attendance' && data && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[['Total Days', data.summary?.TOTAL], ['Present', data.summary?.PRESENT], ['Absent', data.summary?.ABSENT]].map(([k, v]) => (
                  <div key={k as string} className="card p-5 text-center">
                    <div className="text-2xl font-bold text-brand-blue-dark">{v ?? 0}</div>
                    <div className="mt-1 text-xs text-gray-500">{k}</div>
                  </div>
                ))}
              </div>
              <DataTable head={['Date', 'Status', 'Remarks']}
                rows={(data.records || []).map((r: any) => [String(r.ATTENDANCE_DATE).slice(0, 10), r.STATUS, r.REMARKS])}
                empty={t('noData')} />
            </div>
          )}

          {tab === 'routine' && (
            <DataTable head={['Day', 'Period', 'Subject', 'Teacher', 'Time', 'Room']}
              rows={Array.isArray(data) ? data.map((r: any) => [
                r.DAY_OF_WEEK, r.PERIOD, r.SUBJECT_NAME || r.SUBJECT_NAME_BN || '-', r.TEACHER_NAME || '-',
                `${r.START_TIME || ''}${r.END_TIME ? ` - ${r.END_TIME}` : ''}`, r.ROOM || '-']) : []}
              empty={t('noData')} />
          )}

          {tab === 'exams' && (
            <DataTable head={['Exam', 'Date']}
              rows={Array.isArray(data) ? data.map((r: any) => [r.NAME_EN, String(r.EXAM_DATE || '').slice(0, 10)]) : []}
              empty={t('noData')} />
          )}

          {tab === 'fees' && data && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[['Total Fee', `৳${data.summary?.total ?? 0}`], ['Paid', `৳${data.summary?.paid ?? 0}`], ['Due', `৳${data.summary?.due ?? 0}`]].map(([k, v], i) => (
                  <div key={k as string} className={`card p-5 text-center ${i === 2 && Number(String(v).replace(/[^\d.]/g, '')) > 0 ? 'border-l-4 border-red-400' : ''}`}>
                    <div className="text-xl font-bold text-brand-blue-dark">{v}</div>
                    <div className="mt-1 text-xs text-gray-500">{k}</div>
                  </div>
                ))}
              </div>
              <DataTable head={['Fee', 'Type', 'Amount', 'Due Date']}
                rows={(data.definitions || []).map((f: any) => [f.NAME_EN, f.FEE_TYPE, `৳${Number(f.AMOUNT) - Number(f.DISCOUNT || 0)}`, f.DUE_DATE ? String(f.DUE_DATE).slice(0, 10) : '-'])}
                empty={t('noData')} title="Fee Breakdown" />
              <DataTable head={['Ref', 'Amount', 'Method', 'Date', 'Status']}
                rows={(data.payments || []).map((p: any) => [p.TRANSACTION_REF, `৳${p.AMOUNT}`, p.METHOD, String(p.PAID_DATE).slice(0, 10), p.STATUS])}
                empty={t('noData')} title="Payment History" />
            </div>
          )}

          {tab === 'notices' && (
            <div className="space-y-3">
              {Array.isArray(data) && data.map((n: any) => (
                <div key={n.NOTICE_ID} className="card flex items-center gap-4 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-blue/10"><Bell size={18} className="text-brand-blue" /></div>
                  <div className="min-w-0">
                    <div className="font-medium text-ink">{n.TITLE_EN}</div>
                    <div className="text-xs text-gray-400">{String(n.PUBLISH_DATE || '').slice(0, 10)}</div>
                  </div>
                </div>
              ))}
              {Array.isArray(data) && data.length === 0 && <p className="py-8 text-center text-gray-400">{t('noData')}</p>}
            </div>
          )}
        </main>
      </div>
    );
  }

  /* ---------------- Login / lookup ---------------- */
  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-brand-blue/10 blur-3xl" />
      <div className="card relative w-full max-w-md p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/school-logo.png" alt="logo" className="mb-3 h-16 w-16 rounded-full border border-brand-gold-light object-contain" />
          <h1 className="flex items-center gap-2 text-2xl font-bold text-brand-blue-dark"><GraduationCap size={26} className="text-brand-blue" /> Student Portal</h1>
          <p className="mt-1 text-sm text-gray-500">Islam Ganti High School</p>
        </div>
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
          <button onClick={() => setMode('login')} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-white text-brand-blue-dark shadow-sm' : 'text-gray-500'}`}>Student Login</button>
          <button onClick={() => setMode('lookup')} className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${mode === 'lookup' ? 'bg-white text-brand-blue-dark shadow-sm' : 'text-gray-500'}`}>Result Lookup</button>
        </div>
        {mode === 'login' ? (
          <form onSubmit={doLogin} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <input className="input" placeholder="e.g. atik" value={login.username} onChange={e => setLogin({ ...login, username: e.target.value })} required autoFocus />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} required />
            </div>
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign In'}</button>
            <p className="text-center text-xs text-gray-400">Credentials are issued by the school administration.</p>
          </form>
        ) : (
          <>
            <form onSubmit={lookup} className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Student ID</label>
                <input className="input" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} />
              </div>
              <div>
                <label className="label">Roll Number</label>
                <input className="input" value={form.rollNumber} onChange={e => setForm({ ...form, rollNumber: e.target.value })} />
              </div>
              <button className="btn-primary sm:col-span-2">{t('search')}</button>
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
        {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-center text-sm text-red-600">{error}</p>}
        <div className="mt-6 flex items-center justify-between border-t pt-4 text-xs">
          <Link to="/demo-portal" className="font-semibold text-amber-600 hover:underline">Demo Student Login</Link>
          <Link to="/" className="text-gray-400 hover:text-gray-600">← Back to website</Link>
        </div>
      </div>
    </div>
  );
}

function DataTable({ head, rows, empty, title }: { head: string[]; rows: any[][]; empty: string; title?: string }) {
  return (
    <div className="card overflow-x-auto">
      {title && <h3 className="border-b px-5 py-3 font-bold text-ink">{title}</h3>}
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left"><tr>{head.map(h => <th key={h} className="p-3 font-semibold text-gray-600">{h}</th>)}</tr></thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={head.length} className="p-8 text-center text-gray-400">{empty}</td></tr>}
          {rows.map((r, i) => <tr key={i} className="border-t transition hover:bg-gray-50">{r.map((c, j) => <td key={j} className="p-3">{c}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}
