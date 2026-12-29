import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { validId } from '../../shared/validation';
import { Check, X } from 'lucide-react';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);
const savedKey = 'saji.tersimpan';
function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(savedKey) || '[]').filter(validId).slice(0, 100);
  } catch { return []; }
}

export function AppProvider({ children }) {
  const [saved, setSaved] = useState(readSaved);
  const [toast, setToast] = useState('');
  const timer = useRef();

  const notify = useCallback(text => {
    clearTimeout(timer.current);
    setToast(text);
    timer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  function toggleSave(id) {
    const exists = saved.includes(id);
    if (!exists && saved.length >= 100) return notify('Batas 100 menu tersimpan tercapai.');
    const next = exists ? saved.filter(key => key !== id) : [id, ...saved];
    try {
      localStorage.setItem(savedKey, JSON.stringify(next));
      setSaved(next);
      notify(exists ? 'Menu dihapus dari Tersimpan.' : 'Menu disimpan di peramban ini.');
    } catch {
      notify('Penyimpanan peramban tidak tersedia.');
    }
  }

  return <AppContext.Provider value={{ saved, toggleSave, notify }}>
    {children}
    {toast && <div className="toast" role="status"><Check size={18}/>{toast}
      <button aria-label="Tutup notifikasi" onClick={() => setToast('')}><X size={16}/></button>
    </div>}
  </AppContext.Provider>;
}
