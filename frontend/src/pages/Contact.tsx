import { useState } from 'react';
import { useLang } from '../contexts/LangContext';
import { get, post } from '../services/api';

export default function Contact() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [appNo, setAppNo] = useState('');
  const [tracking, setTracking] = useState<any>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    try { await post('/public/contact', form); setSent(true); } catch { setError('Failed to send message'); }
  };

  const track = async () => {
    try { setTracking(await get(`/public/admission/track/${appNo}`)); } catch { setTracking({ error: 'Not found' }); }
  };

  return (
    <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
      <div>
        <h1 className="page-title mb-6">{t('contactUs')}</h1>
        {sent ? <p className="card p-6 text-brand-green font-medium">Message sent successfully.</p> : (
          <form onSubmit={submit} className="card space-y-4 p-6">
            <input required className="input" placeholder="Name *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <input type="email" className="input" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
            <input className="input" placeholder="Subject" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
            <textarea required rows={5} className="input" placeholder="Message *" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button className="btn-primary w-full">{t('submit')}</button>
          </form>
        )}
      </div>
      <div>
        <h2 className="mb-4 text-xl font-bold text-brand-blue-dark">{t('trackApp')}</h2>
        <div className="card flex gap-2 p-4">
          <input className="input" placeholder={t('appNo')} value={appNo} onChange={e => setAppNo(e.target.value)} />
          <button className="btn-primary shrink-0" onClick={track}>{t('search')}</button>
        </div>
        {tracking && !tracking.error && (
          <div className="card mt-4 p-4 text-sm">
            <p><b>{t('appNo')}:</b> {tracking.APPLICATION_NO}</p>
            <p><b>Status:</b> {tracking.STATUS}</p>
            <p><b>Applied:</b> {tracking.CREATED_AT?.slice(0, 10)}</p>
          </div>
        )}
        {tracking?.error && <p className="mt-4 text-sm text-red-600">Application not found.</p>}
      </div>
    </div>
  );
}
