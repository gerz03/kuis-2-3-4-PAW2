import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../auth';
import { messageOf } from '../api';
import { Alert, Back, Field, Loading } from '../components/Ui';
import { validateAccount, normalizeUsername } from '../../shared/validation';

export default function AuthForm({ register = false }) {
  const { notify } = useApp();
  const { login, daftar, user, checking } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState({ username: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const from = state?.from || '/kelola';
  if (checking) return <Loading/>;
  if (user) return <Navigate to={from} replace/>;

  function field(name) {
    return { name, value: data[name], error: errors[name], required: true,
      onChange(e) {
        setData({ ...data, [name]: e.target.value });
        setErrors({ ...errors, [name]: '', ...(name === 'password' && { confirm: '' }) });
        setError('');
      },
    };
  }

  async function submit(event) {
    event.preventDefault();
    const invalid = validateAccount(data, register);
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      event.currentTarget.elements.namedItem(Object.keys(invalid)[0])?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const credentials = { username: normalizeUsername(data.username), password: data.password };
      if (register) await daftar(credentials);
      else await login(credentials);
      notify(register ? 'Pendaftaran berhasil. Anda sudah masuk.' : 'Berhasil masuk.');
      navigate(from, { replace: true });
    } catch (err) {
      setError(messageOf(err));
    } finally { setBusy(false); }
  }

  return <div className="narrow auth">
    <Back/>
    <section className="panel">
      <img src="/saji.svg" className="auth-mark" alt=""/>
      <h1>{register ? 'Buat akun' : 'Selamat datang'}</h1>
      <p>{register ? 'Daftar untuk menambahkan dan mengubah menu.' : 'Masuk untuk mengelola menu Anda.'}</p>
      <form onSubmit={submit} noValidate>
        <Field {...field('username')} label="Username" autoComplete="username" maxLength={40}
          placeholder="Misalnya gerrard" autoCapitalize="none" spellCheck={false}/>
        <Field {...field('password')} label="Kata sandi" type="password" placeholder="Masukkan kata sandi"
          hint={register ? 'Minimal 8 karakter dengan huruf dan angka.' : ''}
          autoComplete={register ? 'new-password' : 'current-password'}/>
        {register && <Field {...field('confirm')} label="Konfirmasi kata sandi" type="password"
          placeholder="Ulangi kata sandi" autoComplete="new-password"/>}
        <Alert text={error}/>
        <button className="btn primary" disabled={busy}>{busy ? 'Memproses…' : register ? 'Daftar' : 'Masuk'}<ArrowRight size={18}/></button>
      </form>
      <p className="auth-alt">{register ? 'Sudah punya akun? ' : 'Belum punya akun? '}
        <Link to={register ? '/login' : '/register'} state={{ from }}>{register ? 'Masuk' : 'Daftar'}</Link>
      </p>
    </section>
  </div>;
}
