import { useState, useEffect } from 'react';
import { api, messageOf } from './api';

// Membatalkan permintaan lama saat pengguna mengetik atau berpindah halaman.
export default function useApi(path) {
  const [cycle, setCycle] = useState(0);
  const [state, setState] = useState({ loading: Boolean(path) });
  useEffect(() => {
    if (!path) { setState({ loading: false }); return; }
    const controller = new AbortController();
    setState({ loading: true });
    api.get(path, { signal: controller.signal })
      .then(res => { if (!controller.signal.aborted) setState({ data: res.data }); })
      .catch(err => { if (!controller.signal.aborted) setState({ error: messageOf(err) }); });
    return () => controller.abort();
  }, [path, cycle]);
  return { ...state, reload: () => setCycle(n => n + 1) };
}
