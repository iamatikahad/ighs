import axios from 'axios';

// VITE_API_URL may be the bare backend origin (e.g. https://host:10000) or
// already include the /api suffix — normalize so baseURL always ends in /api.
// When unset (local dev), requests use the same-origin /api path which the
// Vite dev-server proxies to the backend.
const rawBase = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const API_ORIGIN = rawBase.replace(/\/api$/, ''); // '' in local dev
const baseURL = rawBase ? (API_ORIGIN === rawBase ? `${rawBase}/api` : rawBase) : '/api';

export const api = axios.create({ baseURL });

// Resolve a backend-relative asset path (e.g. /uploads/xyz.jpg) to an
// absolute URL when the API lives on another origin (Vercel -> Tailscale).
// External/data/blob URLs and local dev paths pass through unchanged.
export function assetUrl(path?: string | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) return path;
  return API_ORIGIN ? API_ORIGIN + (path.startsWith('/') ? path : `/${path}`) : path;
}

// fetch()-based helper for callers that need a raw Response (same base URL
// resolution as the axios instance — works on Vercel via VITE_API_URL).
export function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${baseURL}${path}`, init);
}

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('igs_token');
  // Don't clobber an Authorization header already set on the request/defaults
  // (e.g. the student portal sets its own Bearer token).
  if (token && !cfg.headers?.Authorization) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('igs_token');
      if (location.pathname.startsWith('/admin')) location.href = '/admin/login';
    }
    return Promise.reject(err);
  }
);

export const get = <T = any>(url: string, params?: any) => api.get<T>(url, { params }).then(r => r.data);
export const post = <T = any>(url: string, data?: any) => api.post<T>(url, data).then(r => r.data);
export const put = <T = any>(url: string, data?: any) => api.put<T>(url, data).then(r => r.data);
export const del = <T = any>(url: string) => api.delete<T>(url).then(r => r.data);
export const uploadFile = (file: File) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post('/upload', fd).then(r => r.data);
};

// Unauthenticated upload for admission photo / birth certificate
export const uploadAdmissionFiles = (photo: File | null, doc: File | null) => {
  const fd = new FormData();
  if (photo) fd.append('photo', photo);
  if (doc) fd.append('document', doc);
  return api.post('/public/admission/upload', fd).then(r => r.data);
};
