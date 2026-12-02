import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function AdminLogin() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await login(username, password); nav('/admin'); }
    catch { setError('Invalid username or password'); }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-blue-dark to-brand-green p-4">
      <form onSubmit={submit} className="card w-full max-w-sm p-8">
        <h1 className="mb-1 text-xl font-bold text-brand-blue-dark">Admin Login</h1>
        <p className="mb-6 text-sm text-gray-500">Islam Ganti High School CMS</p>
        <label className="label">Username</label>
        <input className="input mb-4" value={username} onChange={e => setUsername(e.target.value)} autoFocus />
        <label className="label">Password</label>
        <input type="password" className="input mb-4" value={password} onChange={e => setPassword(e.target.value)} />
        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}>{loading ? '…' : 'Sign In'}</button>
      </form>
    </div>
  );
}
