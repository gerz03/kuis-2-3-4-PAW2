import axios from 'axios';

// Kuis 2: alamat publik. /api diteruskan Vite ke backend UTS.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 12000,
});

export const tokenKey = 'saji.uts.token';
let cadangan = null;
export const tokenStore = {
  get() {
    try { return localStorage.getItem(tokenKey) || cadangan; }
    catch { return cadangan; }
  },
  set(token) {
    try { localStorage.setItem(tokenKey, token); cadangan = null; }
    catch { cadangan = token; }
  },
  clear() {
    cadangan = null;
    try { localStorage.removeItem(tokenKey); } catch { /* penyimpanan dibatasi */ }
  },
};

// Tugas 4: satu instance Axios untuk semua halaman.
api.interceptors.request.use(config => {
  const token = tokenStore.get();
  if (token && !['/auth/login', '/auth/register'].includes(config.url)) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

api.interceptors.response.use(res => res, err => {
  const token = tokenStore.get();
  const memakaiToken = token && err.config?.headers?.Authorization === 'Bearer ' + token;
  if (err.response?.status === 401 && memakaiToken) {
    tokenStore.clear();
    window.dispatchEvent(new Event('saji:expired'));
  }
  return Promise.reject(err);
});

export function messageOf(err) {
  const body = err.response?.data;
  if (body?.detail?.length && Array.isArray(body.detail)) return body.detail.join(' ');
  if (body?.message) return body.message;
  if (err.code === 'ECONNABORTED') return 'Server terlalu lama merespons. Coba lagi.';
  return 'API belum dapat dihubungi. Pastikan backend UTS berjalan dan API_TARGET sesuai.';
}

export function qs(params) {
  const s = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') s.set(key, value);
  }
  return s.size ? '?' + s : '';
}
