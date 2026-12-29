import { startTransition, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bookmark, Compass, LayoutDashboard, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../auth';

function Header() {
  const { user, checking, logout, punyaRole } = useAuth();
  const { notify } = useApp();
  const navigate = useNavigate();
  return <header className="top"><div className="wrap top-inner">
    <Link className="brand" to="/" aria-label="Saji, beranda"><img src="/saji.svg" alt=""/>Saji<span>.</span></Link>
    <nav aria-label="Utama">
      <NavLink to="/" end><Compass/>Jelajah</NavLink>
      <NavLink to="/tersimpan"><Bookmark/>Tersimpan</NavLink>
      <NavLink to="/kelola"><LayoutDashboard/>Kelola Menu</NavLink>
      {punyaRole('admin') && <NavLink to="/kelola/kategori"><LayoutDashboard/>Kelola Kategori</NavLink>}
    </nav>
    <div className="account">
      {!checking && (user ? <>
        <Link to="/kelola" className="profile" title={user.username}><span>{user.username[0].toUpperCase()}</span>
          <div><strong>{user.username}</strong><small>{user.role === 'admin' ? 'Admin' : 'Pengguna'}</small></div>
        </Link>
        <button className="logout" title="Keluar" aria-label="Keluar" onClick={() => {
          startTransition(() => { logout(); navigate('/', { replace: true }); });
          notify('Anda sudah keluar.');
        }}><LogOut size={18}/></button>
      </> : <><Link className="login-link" to="/login">Masuk</Link><Link className="btn primary" to="/register">Daftar</Link></>)}
    </div>
  </div></header>;
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return <>
    <Header/>
    <main className="wrap" key={pathname}>
      <Outlet/>
    </main>
    <footer className="wrap"><span>Saji · Katalog Menu</span><span>PAW 2 &nbsp; / &nbsp; 2428240067</span></footer>
  </>;
}
