import { createContext, useContext, useState, ReactNode } from 'react';
import { post } from '../services/api';

interface AuthUser { userId: number; username: string; fullName: string; roles: string[]; permissions: string[] }
interface AuthCtx {
  user: AuthUser | null;
  token: string | null;
  login: (u: string, p: string) => Promise<void>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx>({ user: null, token: null, login: async () => {}, logout: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem('igs_token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    try { return JSON.parse(localStorage.getItem('igs_user') || 'null'); } catch { return null; }
  });

  const login = async (username: string, password: string) => {
    const res = await post('/admin/auth/login', { username, password });
    localStorage.setItem('igs_token', res.token);
    localStorage.setItem('igs_user', JSON.stringify(res.user));
    setToken(res.token); setUser(res.user);
  };
  const logout = () => {
    localStorage.removeItem('igs_token'); localStorage.removeItem('igs_user');
    setToken(null); setUser(null);
  };
  return <Ctx.Provider value={{ user, token, login, logout }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
