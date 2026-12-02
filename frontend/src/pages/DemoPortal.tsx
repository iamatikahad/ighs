import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, User, CalendarCheck, FileText, Clock, Bell, Wallet, Download, LogOut, LayoutDashboard, BookOpen, Printer } from 'lucide-react';

// DEMO-ONLY student portal — all data is SAMPLE DATA, not real records.
const DEMO = { name: 'Rahim Ahmed', id: 'IGHS-2026-001', cls: 'Class 10', section: 'A', roll: '01', group: 'Science', year: '2026', father: 'Sample Father', mother: 'Sample Mother', dob: '2010-05-14', gender: 'Male', blood: 'B+', phone: '01XXXXXXXXX', email: 'demo.student@example.com' };
const ATT = [92, 95, 90, 88, 96, 93, 91, 94, 89, 97, 92, 95];
const RESULTS = [
  { exam: 'First Terminal 2026', subjects: [['Bangla 1st Paper', 78], ['English 1st Paper', 82], ['Mathematics', 88], ['Physics', 85], ['Chemistry', 80], ['Biology', 83]], gpa: '4.10', total: '498/600' },
  { exam: 'Unit Test 1', subjects: [['Bangla 1st Paper', 72], ['English 1st Paper', 76], ['Mathematics', 80]], gpa: '3.80', total: '228/300' },
];
const ROUTINE = [
  ['Saturday', 'Bangla 1st Paper', 'Sample Teacher', '08:30-09:15', 'R-01'], ['Saturday', 'Physics', 'Sample Teacher', '09:30-10:15', 'Lab-1'],
  ['Sunday', 'Mathematics', 'Sample Teacher', '08:30-09:15', 'R-02'], ['Sunday', 'Chemistry', 'Sample Teacher', '09:30-10:15', 'Lab-2'],
  ['Monday', 'English 1st Paper', 'Sample Teacher', '08:30-09:15', 'R-01'], ['Monday', 'Biology', 'Sample Teacher', '10:30-11:15', 'Lab-3'],
];
const NOTICES = [
  { t: 'Exam Notice', d: 'Mid-term examination routine will be published next week.', tag: 'Exam' },
  { t: 'Holiday Announcement', d: 'School closed on Friday for weekly holiday.', tag: 'Holiday' },
  { t: 'Class Update', d: 'Science fair registration opens Monday.', tag: 'Class' },
  { t: 'Important', d: 'Bring admit card for all examinations.', tag: 'Important' },
];
const FEES = [
  { item: 'Monthly Tuition', amount: 500, paid: 500 }, { item: 'Examination Fee', amount: 300, paid: 300 },
  { item: 'Library Fee', amount: 100, paid: 0 }, { item: 'Sports Fee', amount: 200, paid: 200 },
];

const MENU = [
  ['dashboard', 'Dashboard', LayoutDashboard], ['profile', 'Profile', User], ['attendance', 'Attendance', CalendarCheck],
  ['results', 'Results', FileText], ['routine', 'Class Routine', Clock], ['notices', 'Notice Board', Bell],
  ['fees', 'Fees & Payment', Wallet], ['downloads', 'Downloads', Download],
] as const;

export default function DemoPortal() {
  const [authed, setAuthed] = useState(false);
  const [form, setForm] = useState({ u: '', p: '' });
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<string>('dashboard');
  const [pwd, setPwd] = useState({ a: '', b: '' });
  const [pwdMsg, setPwdMsg] = useState('');

  const login = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.u === 'demo.student' && form.p === 'Student@123') setAuthed(true);
    else setErr('Invalid demo credentials. Use demo.student / Student@123');
  };

  if (!authed) return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center py-16">
      <div className="card w-full p-8 text-center">
        <GraduationCap className="mx-auto mb-3 text-brand-blue" size={40} />
        <h1 className="text-2xl font-bold text-brand-blue-dark">Demo Student Login</h1>
        <p className="mt-1 text-xs text-amber-600 font-semibold">SAMPLE DATA — demo account only, not a real student</p>
        <form onSubmit={login} className="mt-6 space-y-3 text-left">
          <input className="input w-full" placeholder="Username" value={form.u} onChange={e => setForm({ ...form, u: e.target.value })} />
          <input className="input w-full" type="password" placeholder="Password" value={form.p} onChange={e => setForm({ ...form, p: e.target.value })} />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button className="btn-primary w-full">Login</button>
        </form>
        <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-500">
          Demo: <code>demo.student</code> / <code>Student@123</code>
        </p>
        <Link to="/portal" className="mt-3 inline-block text-sm text-brand-blue hover:underline">← Real Student Portal</Link>
      </div>
    </div>
  );

  const avg = Math.round(ATT.reduce((a, b) => a + b, 0) / ATT.length);
  const totalFee = FEES.reduce((a, f) => a + f.amount, 0);
  const paid = FEES.reduce((a, f) => a + f.paid, 0);

  const content: Record<string, React.ReactNode> = {
    dashboard: (
      <div className="space-y-6">
        <div className="card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-blue text-3xl font-bold text-white">R</div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-ink">Welcome, {DEMO.name}!</h2>
            <p className="text-sm text-gray-500">{DEMO.id} • {DEMO.cls}-{DEMO.section} • Roll {DEMO.roll} • {DEMO.group} Group • {DEMO.year}</p>
          </div>
          <div className="rounded-xl bg-brand-blue/10 px-4 py-2 text-center"><div className="text-2xl font-bold text-brand-blue">{avg}%</div><div className="text-xs text-gray-500">Attendance</div></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['Attendance', `${avg}%`], ['Latest GPA', '4.10'], ['Fee Due', `৳${totalFee - paid}`], ['Notices', String(NOTICES.length)]].map(([l, v]) => (
            <div key={l} className="card p-4 text-center"><div className="text-2xl font-bold text-brand-blue">{v}</div><div className="text-xs text-gray-500">{l}</div></div>
          ))}
        </div>
        <div className="card p-5"><h3 className="mb-3 font-bold text-ink">Recent Notices</h3>
          {NOTICES.slice(0, 3).map(n => <div key={n.t} className="flex items-center justify-between border-b py-2 text-sm last:border-0"><span>{n.t}</span><span className="rounded bg-brand-blue/10 px-2 py-0.5 text-xs text-brand-blue">{n.tag}</span></div>)}
        </div>
      </div>
    ),
    profile: (
      <div className="space-y-6">
        <h2 className="page-title">Student Profile</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6"><h3 className="mb-3 font-bold text-brand-blue-dark">Personal Information</h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[['Full Name', DEMO.name], ['Father', DEMO.father], ['Mother', DEMO.mother], ['Date of Birth', DEMO.dob], ['Gender', DEMO.gender], ['Blood Group', DEMO.blood], ['Phone', DEMO.phone], ['Email', DEMO.email], ['Address', 'Ganti, Pabna (SAMPLE)'], ['Permanent', 'Ganti, Pabna (SAMPLE)']].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-gray-400">{k}</dt><dd className="font-medium text-gray-800">{v}</dd></div>
              ))}
            </dl>
          </div>
          <div className="card p-6"><h3 className="mb-3 font-bold text-brand-blue-dark">Academic Information</h3>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {[['Student ID', DEMO.id], ['Class', DEMO.cls], ['Section', DEMO.section], ['Roll', DEMO.roll], ['Group', DEMO.group], ['Session', DEMO.year], ['Admission', '2026-01-15 (SAMPLE)'], ['School', 'Islam Ganti High School']].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-gray-400">{k}</dt><dd className="font-medium text-gray-800">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        <p className="text-center text-xs text-amber-600 font-semibold">All profile details are SAMPLE DATA</p>
      </div>
    ),
    attendance: (
      <div className="space-y-6">
        <h2 className="page-title">Attendance</h2>
        <div className="grid gap-4 sm:grid-cols-4">
          {[['Total Days', '220'], ['Present', '204'], ['Absent', '16'], ['Percentage', `${avg}%`]].map(([l, v]) => <div key={l} className="card p-4 text-center"><div className="text-xl font-bold text-brand-blue">{v}</div><div className="text-xs text-gray-500">{l}</div></div>)}
        </div>
        <div className="card p-5"><h3 className="mb-4 font-bold text-ink">Monthly Attendance (%)</h3>
          <div className="flex h-40 items-end gap-2">
            {['J','F','M','A','M','J','J','A','S','O','N','D'].map((m, i) => (
              <div key={m} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t bg-brand-blue/80 transition hover:bg-brand-blue" style={{ height: `${ATT[i]}%` }} title={`${ATT[i]}%`} />
                <span className="text-[10px] text-gray-400">{m}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    results: (
      <div className="space-y-6">
        <h2 className="page-title">Examination Results</h2>
        {RESULTS.map((r, i) => (
          <div key={i} className="card overflow-x-auto p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-ink">{r.exam}</h3>
              <span className="rounded-lg bg-brand-gold/20 px-3 py-1 text-sm font-bold text-brand-blue-dark">GPA {r.gpa} • {r.total}</span>
            </div>
            <table className="w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="p-2">Subject</th><th className="p-2">Marks</th><th className="p-2">Grade</th></tr></thead>
              <tbody>{r.subjects.map(([s, m]: any) => <tr key={s} className="border-t"><td className="p-2">{s}</td><td className="p-2 font-semibold">{m}</td><td className="p-2">{m >= 80 ? 'A+' : m >= 70 ? 'A' : m >= 60 ? 'A-' : 'B'}</td></tr>)}</tbody>
            </table>
          </div>
        ))}
        <p className="text-center text-xs text-amber-600 font-semibold">Sample results for demonstration</p>
      </div>
    ),
    routine: (
      <div className="space-y-6">
        <h2 className="page-title">Class Routine — {DEMO.cls}-{DEMO.section} ({DEMO.group})</h2>
        <div className="card overflow-x-auto p-5">
          <table className="w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="p-2">Day</th><th className="p-2">Subject</th><th className="p-2">Teacher</th><th className="p-2">Time</th><th className="p-2">Room</th></tr></thead>
            <tbody>{ROUTINE.map((r, i) => <tr key={i} className="border-t"><td className="p-2 font-medium">{r[0]}</td><td className="p-2">{r[1]}</td><td className="p-2 text-gray-600">{r[2]}</td><td className="p-2">{r[3]}</td><td className="p-2">{r[4]}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    ),
    notices: (
      <div className="space-y-4">
        <h2 className="page-title">Notice Board</h2>
        {NOTICES.map(n => <div key={n.t} className="card flex items-center justify-between p-4"><div><div className="font-semibold text-ink">{n.t}</div><div className="text-sm text-gray-500">{n.d}</div></div><span className="rounded bg-brand-blue/10 px-2 py-1 text-xs font-semibold text-brand-blue">{n.tag}</span></div>)}
      </div>
    ),
    fees: (
      <div className="space-y-6">
        <h2 className="page-title">Fees &amp; Payment</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[['Total Fee', `৳${totalFee}`], ['Paid', `৳${paid}`], ['Due', `৳${totalFee - paid}`]].map(([l, v]) => <div key={l} className="card p-4 text-center"><div className="text-xl font-bold text-brand-blue">{v}</div><div className="text-xs text-gray-500">{l}</div></div>)}
        </div>
        <div className="card overflow-x-auto p-5">
          <h3 className="mb-3 font-bold text-ink">Fee Breakdown &amp; Payment History</h3>
          <table className="w-full text-sm"><thead><tr className="text-left text-gray-500"><th className="p-2">Item</th><th className="p-2">Amount</th><th className="p-2">Paid</th><th className="p-2">Status</th></tr></thead>
            <tbody>{FEES.map(f => <tr key={f.item} className="border-t"><td className="p-2">{f.item}</td><td className="p-2">৳{f.amount}</td><td className="p-2">৳{f.paid}</td><td className="p-2">{f.paid >= f.amount ? <span className="text-green-600">Paid</span> : <span className="text-red-600">Due</span>}</td></tr>)}</tbody>
          </table>
        </div>
      </div>
    ),
    downloads: (
      <div className="space-y-6">
        <h2 className="page-title">Downloads</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <button onClick={() => window.print()} className="card card-hover flex items-center gap-4 p-5 text-left"><Printer className="text-brand-blue" size={28} /><div><div className="font-bold text-ink">ID Card</div><div className="text-xs text-gray-500">Print / Save as PDF</div></div></button>
          <button onClick={() => window.print()} className="card card-hover flex items-center gap-4 p-5 text-left"><FileText className="text-brand-blue" size={28} /><div><div className="font-bold text-ink">Result Sheet</div><div className="text-xs text-gray-500">Latest exam result</div></div></button>
        </div>
        <div className="card p-5">
          <h3 className="mb-3 font-bold text-ink">Change Password</h3>
          <div className="flex max-w-sm flex-col gap-2">
            <input className="input" type="password" placeholder="New password" value={pwd.a} onChange={e => setPwd({ ...pwd, a: e.target.value })} />
            <input className="input" type="password" placeholder="Confirm" value={pwd.b} onChange={e => setPwd({ ...pwd, b: e.target.value })} />
            <button className="btn-primary w-32" onClick={() => { if (pwd.a && pwd.a === pwd.b) setPwdMsg('Password updated (demo)'); else setPwdMsg('Passwords do not match'); }}>Update</button>
            {pwdMsg && <p className="text-sm text-gray-600">{pwdMsg}</p>}
          </div>
        </div>
      </div>
    ),
  };

  return (
    <div className="flex min-h-[70vh] flex-col gap-6 md:flex-row">
      <aside className="w-full shrink-0 md:w-56">
        <div className="card mb-3 flex items-center gap-3 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue font-bold text-white">R</div>
          <div className="min-w-0"><div className="truncate text-sm font-bold text-ink">{DEMO.name}</div><div className="truncate text-xs text-gray-400">{DEMO.id}</div></div>
        </div>
        <nav className="card flex flex-row flex-wrap gap-1 p-2 md:flex-col">
          {MENU.map(([k, label, Icon]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${tab === k ? 'bg-brand-blue text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
              <Icon size={16} /> {label}
            </button>
          ))}
          <button onClick={() => { setAuthed(false); setForm({ u: '', p: '' }); }} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"><LogOut size={16} /> Logout</button>
        </nav>
      </aside>
      <main className="min-w-0 flex-1">{content[tab]}</main>
    </div>
  );
}
