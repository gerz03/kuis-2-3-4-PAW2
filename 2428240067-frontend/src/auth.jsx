import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenKey, tokenStore } from './api';
import { useApp } from './context/AppContext';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const { notify } = useApp();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  // Gunakan profil yang dikembalikan server setelah verifikasi JWT.
  const muatProfil = useCallback(async signal => {
    const current = tokenStore.get();
    if (!current) { setUser(null); return; }
    const { data } = await api.get('/auth/me', { signal });
    if (!signal?.aborted && tokenStore.get() === current) setUser(data);
  }, []);

  useEffect(() => {
    let controller;
    const refresh = () => {
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      setChecking(Boolean(tokenStore.get()));
      muatProfil(signal).catch(err => {
        if (signal.aborted) return;
        setUser(null);
        if (err.response?.status !== 401) notify('Profil belum tersedia. Cek koneksi API.');
      }).finally(() => { if (!signal.aborted) setChecking(false); });
    };
    const expired = () => {
      setUser(null);
      notify('Sesi berakhir. Silakan masuk lagi.');
    };
    const onStorage = event => {
      if (event.key === tokenKey || event.key === null) refresh();
    };
    window.addEventListener('saji:expired', expired);
    window.addEventListener('storage', onStorage);
    refresh();
    return () => {
      controller.abort();
      window.removeEventListener('saji:expired', expired);
      window.removeEventListener('storage', onStorage);
    };
  }, [muatProfil, notify]);

  useEffect(() => {
    if (!user) return;
    const akhir = Date.parse(user.berlakuSampai);
    const token = tokenStore.get();
    let timeout;
    function cekWaktu() {
      clearTimeout(timeout);
      if (tokenStore.get() !== token) return;
      const sisa = akhir - Date.now();
      if (sisa > 0) timeout = setTimeout(cekWaktu, Math.min(sisa + 30, 2147483647));
      else {
        logout();
        notify('Sesi berakhir. Silakan masuk lagi.');
      }
    }
    cekWaktu();
    window.addEventListener('focus', cekWaktu);
    return () => { clearTimeout(timeout); window.removeEventListener('focus', cekWaktu); };
  }, [user, notify, logout]);

  async function login(credentials) {
    const { data } = await api.post('/auth/login', credentials);
    tokenStore.set(data.token);
    try { await muatProfil(); }
    catch (err) {
      if (tokenStore.get() === data.token) logout();
      throw err;
    }
  }

  async function daftar(credentials) {
    await api.post('/auth/register', credentials);
    await login(credentials);
  }

  const punyaRole = (...roles) => Boolean(user && roles.includes(user.role));
  return <AuthContext.Provider value={{ user, checking, login, daftar, logout, punyaRole }}>
    {children}
  </AuthContext.Provider>;
}
