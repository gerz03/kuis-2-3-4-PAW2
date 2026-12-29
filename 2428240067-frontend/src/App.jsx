import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import Layout from './components/Layout';
import { Loading, Notice } from './components/Ui';
import Catalog from './pages/Catalog';
import AuthForm from './pages/AuthForm';
import Detail from './pages/Detail';
import Manage from './pages/Manage';
import MenuForm from './pages/MenuForm';
import Kategori from './pages/Kategori';

function WajibLogin({ admin = false }) {
  const { checking, user, punyaRole } = useAuth();
  const location = useLocation();
  if (checking) return <Loading/>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }}/>;
  if (admin && !punyaRole('admin')) return <Navigate to="/kelola" replace/>;
  return <Outlet/>;
}

export default function App() {
  return <Routes>
    <Route element={<Layout/>}>
      <Route index element={<Catalog/>}/>
      <Route path="tersimpan" element={<Catalog savedOnly/>}/>
      <Route path="sajian/:id" element={<Detail/>}/>
      <Route path="login" element={<AuthForm/>}/>
      <Route path="register" element={<AuthForm register/>}/>
      <Route element={<WajibLogin/>}>
        <Route path="kelola" element={<Manage/>}/>
        <Route path="kelola/tambah" element={<MenuForm/>}/>
        <Route path="kelola/:id/edit" element={<MenuForm/>}/>
      </Route>
      <Route element={<WajibLogin admin/>}>
        <Route path="kelola/kategori" element={<Kategori/>}/>
      </Route>
      <Route path="*" element={<Notice><h2>Halaman tidak ditemukan</h2>
        <Link className="btn dark" to="/">Kembali ke katalog</Link></Notice>}/>
    </Route>
  </Routes>;
}
