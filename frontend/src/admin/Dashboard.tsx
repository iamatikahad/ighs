import { useEffect, useState } from 'react';
import { get, API_ORIGIN } from '../services/api';
import { io } from 'socket.io-client';

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [toasts, setToasts] = useState<string[]>([]);

  const load = () => get('/admin/dashboard').then(setData).catch(() => {});
  useEffect(() => {
    load();
    const socket = io(API_ORIGIN || window.location.origin);
    socket.on('connect', () => socket.emit('join-admin'));
    const onApp = (d: any) => { push(`New admission: ${d.applicationNo}`); load(); };
    const onMsg = (d: any) => { push(`New message from ${d.name}`); load(); };
    socket.on('new-application', onApp);
    socket.on('new-message', onMsg);
    return () => { socket.disconnect(); };
  }, []);

  const push = (msg: string) => {
    setToasts(t => [...t, msg].slice(-5));
    setTimeout(() => setToasts(t => t.filter(x => x !== msg)), 6000);
  };

  const cards = [
    ['Pending Applications', data?.pendingApplications],
    ['Total Applications', data?.totalApplications],
    ['Unread Messages', data?.unreadMessages],
    ['Published Notices', data?.publishedNotices],
    ['Teachers', data?.teachers],
    ['News Items', data?.news],
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Dashboard</h1>
      {toasts.length > 0 && (
        <div className="fixed right-4 top-4 z-50 space-y-2">
          {toasts.map((t, i) => <div key={i} className="rounded-lg bg-brand-green px-4 py-2 text-sm text-white shadow-lg">{t}</div>)}
        </div>
      )}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map(([label, val]) => (
          <div key={label as string} className="card p-4">
            <div className="text-2xl font-bold text-brand-blue">{val ?? '—'}</div>
            <div className="text-xs text-gray-500">{label}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Recent Applications</h2>
          <table className="w-full text-sm">
            <tbody>
              {(data?.recentApplications || []).map((a: any) => (
                <tr key={a.APPLICATION_NO} className="border-t">
                  <td className="py-2">{a.STUDENT_NAME_EN}</td>
                  <td className="py-2 text-gray-500">{a.APPLICATION_NO}</td>
                  <td className="py-2"><span className="rounded bg-yellow-100 px-2 py-0.5 text-xs">{a.STATUS}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">Recent Messages</h2>
          <table className="w-full text-sm">
            <tbody>
              {(data?.recentMessages || []).map((m: any) => (
                <tr key={m.MESSAGE_ID} className="border-t">
                  <td className="py-2">{m.NAME}</td>
                  <td className="py-2 text-gray-500">{m.SUBJECT}</td>
                  <td className="py-2 text-gray-400 text-xs">{m.CREATED_AT?.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
