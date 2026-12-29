import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bookmark, ChefHat, CircleAlert,
  CookingPot, Eye, EyeOff, LoaderCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const rupiah = value => 'Rp' + Number(value).toLocaleString('id-ID');
export const pictures = ['Nasi goreng', 'Kopi susu', 'Pempek', 'Sate ayam', 'Mie ayam',
  'Cendol', 'Pisang goreng', 'Ayam geprek', 'Teh lemon'];

export function Photo({ index }) {
  if (!Number.isInteger(index) || !pictures[index]) {
    return <div className="photo placeholder" aria-hidden="true"><CookingPot size={44} strokeWidth={1.4}/></div>;
  }
  const style = { '--x': (index % 3) * 50 + '%', '--y': Math.floor(index / 3) * 50 + '%' };
  return <div className="photo" style={style} role="img" aria-label={'Ilustrasi ' + pictures[index]} />;
}

export function Save({ id, label = false }) {
  const { saved, toggleSave } = useApp();
  const active = saved.includes(id);
  const title = active ? 'Hapus dari Tersimpan' : 'Simpan menu';
  return <button type="button" className={(label ? 'btn outline' : 'bookmark') + (active ? ' selected' : '')}
    title={title} aria-label={title} aria-pressed={active} onClick={() => toggleSave(id)}>
    <Bookmark size={18} fill={active ? 'currentColor' : 'none'}/>{label && (active ? 'Tersimpan' : 'Simpan')}
  </button>;
}

export function Loading() {
  return <div className="loading" role="status"><LoaderCircle className="spin" size={22}/>Memuat data…</div>;
}

export function Notice({ error, children, retry }) {
  return <div className={'notice' + (error ? ' warning' : '')} role={error ? 'alert' : 'status'}>
    {error ? <CircleAlert size={34}/> : <ChefHat size={40} />}
    {error || children}
    {retry && <button className="btn outline" onClick={retry}>Coba lagi</button>}
  </div>;
}

export function Alert({ text }) {
  return text && <p className="alert" role="alert"><CircleAlert size={17}/>{text}</p>;
}

export function Back({ to = '/', children = 'Kembali ke katalog' }) {
  return <Link className="back" to={to}><ArrowLeft size={17}/>{children}</Link>;
}

export function Field({ label, name, error, options, type = 'text', hint, ...props }) {
  const [show, setShow] = useState(false);
  const attr = { id: name, name, 'aria-invalid': !!error, 'aria-describedby': (error || hint) ? name + '-info' : undefined, ...props };
  return <div className={'field' + (error ? ' invalid' : '')}>
    <label htmlFor={name}>{label}</label>
    {options ? <select {...attr}>{options}</select> : <div className="input-wrap">
      <input type={show ? 'text' : type} {...attr}/>
      {type === 'password' && <button type="button" className="eye" aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
        onClick={() => setShow(!show)}>{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button>}
    </div>}
    {(error || hint) && <small id={name + '-info'}>{error || hint}</small>}
  </div>;
}

export function Modal({ title, children, close, busy }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="modalTitle" onCancel={event => {
    event.preventDefault();
    if (!busy) close();
  }}>
    <header><h2 id="modalTitle">{title}</h2><button type="button" disabled={busy} aria-label="Tutup" onClick={close}><X size={20}/></button></header>
    {children}
  </dialog>;
}
