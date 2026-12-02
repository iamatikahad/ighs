import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('igs_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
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
