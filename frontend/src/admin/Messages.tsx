import { useEffect, useState } from 'react';
import { get, put, del } from '../services/api';
import { MailOpen, Trash2 } from 'lucide-react';

export default function Messages() {
  const [items, setItems] = useState<any[]>([]);
  const [unreadOnly, setUnreadOnly] = useState(false);

  const load = () => get('/admin/messages', unreadOnly ? { unread: 1 } : undefined).then(setItems).catch(() => {});
  useEffect(() => { load(); }, [unreadOnly]);

  const markRead = async (id: any) => { await put(`/admin/messages/${id}/read`); load(); };
  const remove = async (id: any) => { if (confirm('Delete message?')) { await del(`/admin/messages/${id}`); load(); } };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={unreadOnly} onChange={e => setUnreadOnly(e.target.checked)} /> Unread only
        </label>
      </div>
      <div className="space-y-3">
        {items.length === 0 && <p className="text-gray-500">No messages</p>}
        {items.map(m => (
          <div key={m.MESSAGE_ID} className={`card p-4 ${m.IS_READ === 0 ? 'border-l-4 border-l-brand-blue' : ''}`}>
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold">{m.NAME} {m.SUBJECT && <span className="text-gray-500 font-normal">— {m.SUBJECT}</span>}</div>
                <div className="text-xs text-gray-400">{m.EMAIL} {m.PHONE} • {m.CREATED_AT?.slice(0, 16)}</div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{m.MESSAGE}</p>
              </div>
              <div className="flex gap-2">
                {m.IS_READ === 0 && <button onClick={() => markRead(m.MESSAGE_ID)} className="text-brand-blue" title="Mark read"><MailOpen size={16} /></button>}
                <button onClick={() => remove(m.MESSAGE_ID)} className="text-red-600" title="Delete"><Trash2 size={16} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
