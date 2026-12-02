import { useEffect, useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, post, uploadAdmissionFiles } from '../services/api';

export default function Apply() {
  const { lang, t } = useLang();
  const [classes, setClasses] = useState<any[]>([]);
  const [admission, setAdmission] = useState<any>(null);
  const [form, setForm] = useState<any>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [doc, setDoc] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<{ applicationNo: string } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    get('/public/admission-info').then((info: any) => {
      setAdmission(info);
      if (info?.open && info.classes?.length) setClasses(info.classes);
      else get('/public/classes').then(setClasses).catch(() => {});
    }).catch(() => get('/public/classes').then(setClasses).catch(() => {}));
  }, []);

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      const { photoPath, documentPath } = await uploadAdmissionFiles(photo, doc);
      const res = await post('/public/admission', {
        ...form, photoPath, documentPath,
        admissionSessionId: admission?.session?.ADMISSION_SESSION_ID || null,
      });
      setDone(res);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Submission failed');
    }
    setSubmitting(false);
  };

  if (admission && !admission.open) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <div className="card p-8">
          <h1 className="text-xl font-bold text-brand-blue-dark">Admission Closed</h1>
          <p className="mt-3 text-gray-600">Online applications are not currently open. Please check the Admission page later or contact the school office.</p>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-brand-green">{t('submit')} ✓</h1>
          <p className="mt-3 text-gray-600">Your application has been submitted.</p>
          <p className="mt-2 text-sm text-gray-500">{t('appNo')}: <span className="font-mono font-bold text-brand-blue">{done.applicationNo}</span></p>
          <p className="mt-2 text-xs text-gray-400">Save this number to track your application status.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="page-title mb-2">{t('apply')}</h1>
      <p className="mb-6 text-sm text-gray-500">Fill in the admission application form. Fields marked * are required.</p>
      <form onSubmit={submit} className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Student Name (English) *</label>
            <input required className="input" value={form.studentNameEn || ''} onChange={e => set('studentNameEn', e.target.value)} /></div>
          <div><label className="label">Student Name (বাংলা)</label>
            <input className="input" value={form.studentNameBn || ''} onChange={e => set('studentNameBn', e.target.value)} /></div>
          <div><label className="label">Father's Name *</label>
            <input required className="input" value={form.fatherName || ''} onChange={e => set('fatherName', e.target.value)} /></div>
          <div><label className="label">Mother's Name</label>
            <input className="input" value={form.motherName || ''} onChange={e => set('motherName', e.target.value)} /></div>
          <div><label className="label">Date of Birth</label>
            <input type="date" className="input" value={form.dateOfBirth || ''} onChange={e => set('dateOfBirth', e.target.value)} /></div>
          <div><label className="label">Gender</label>
            <select className="input" value={form.gender || ''} onChange={e => set('gender', e.target.value)}>
              <option value="">—</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
            </select></div>
          <div><label className="label">Class Applied For</label>
            <select className="input" value={form.classId || ''} onChange={e => set('classId', e.target.value ? Number(e.target.value) : null)}>
              <option value="">—</option>
              {classes.map(c => <option key={c.CLASS_ID} value={c.CLASS_ID}>{lang === 'bn' && c.NAME_BN ? c.NAME_BN : c.NAME_EN}</option>)}
            </select></div>
          <div><label className="label">Previous School</label>
            <input className="input" value={form.previousSchool || ''} onChange={e => set('previousSchool', e.target.value)} /></div>
          <div><label className="label">Guardian Phone *</label>
            <input required className="input" value={form.guardianPhone || ''} onChange={e => set('guardianPhone', e.target.value)} /></div>
          <div><label className="label">Guardian Email</label>
            <input type="email" className="input" value={form.guardianEmail || ''} onChange={e => set('guardianEmail', e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">Present Address</label>
            <textarea className="input" rows={2} value={form.presentAddress || ''} onChange={e => set('presentAddress', e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">Permanent Address</label>
            <textarea className="input" rows={2} value={form.permanentAddress || ''} onChange={e => set('permanentAddress', e.target.value)} /></div>
          <div><label className="label">Student Photo</label>
            <input type="file" accept="image/*" className="input" onChange={e => setPhoto(e.target.files?.[0] || null)} /></div>
          <div><label className="label">Birth Certificate</label>
            <input type="file" accept=".pdf,image/*" className="input" onChange={e => setDoc(e.target.files?.[0] || null)} /></div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full" disabled={submitting}>{submitting ? 'Submitting…' : t('submit')}</button>
      </form>
    </div>
  );
}
