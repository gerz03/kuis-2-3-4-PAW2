import Pagination from '../components/Pagination';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pencil, Plus, Trash2, Tags } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, messageOf } from '../api';
import useMenus from '../hooks/useMenus';
import { useAuth } from '../auth';
import { Alert, Loading, Modal, Notice, Photo, rupiah } from '../components/Ui';
import { SearchBox } from './Catalog';

export default function Manage() {
  const { saved, toggleSave, notify } = useApp();
  const { punyaRole } = useAuth();
  const menus = useMenus({ limit: 8 });
  const { meta, loading, error, reload } = menus;
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const loc = useLocation();
  const back = loc.pathname + loc.search;

  async function remove() {
    setBusy(true);
    try {
      await api.delete('/menu/' + target._id);
      if (saved.includes(target._id)) toggleSave(target._id);
      setTarget(null);
      notify('Menu berhasil dihapus.');
      reload();
    } catch (err) { setProblem(messageOf(err)); }
    finally { setBusy(false); }
  }

  return <>
    <section className="page-heading">
      <div><h1>Kelola menu</h1><p>{punyaRole('admin') ? 'Akses admin' : 'Akses pengguna · Hanya admin yang dapat menghapus menu.'}</p></div>
      <div className="actions">
         {punyaRole('admin') && <Link className="btn outline" to="/kelola/kategori"><Tags size={17}/>Kelola kategori</Link>}
        <Link to="/kelola/tambah" className="btn primary"><Plus size={18}/>Tambah menu</Link>
      </div>
    </section>
    <section className="panel manage">
      <div className="manage-head"><h2>Daftar menu {meta && <span>{meta.total}</span>}</h2><SearchBox menus={menus}/></div>
      {error ? <Notice error={error} retry={reload}/> : loading ? <Loading/> : !meta?.total ?
        <Notice><h2>{menus.draft ? 'Pencarian tidak menemukan menu' : 'Belum ada menu'}</h2>
          {menus.draft ? <button className="btn outline" onClick={menus.reset}>Hapus filter</button>
            : <Link to="/kelola/tambah" className="btn dark">Tambah menu pertama</Link>}</Notice> :
        <><div className="rows">
          <div className="row row-head"><span>Nama menu</span><span>Kategori</span><span>Kota</span><span>Harga</span><span>Aksi</span></div>
          {meta.data.map(item => <div key={item._id} className="row">
            <Link className="name" to={'/sajian/' + item._id} state={{ back }}><div className="thumb"><Photo index={item.gambar}/></div>{item.nama}</Link>
            <span className="row-cat">{item.kategoriId?.nama || '—'}</span>
            <span className="row-city">{item.alamat?.kota || '—'}</span>
            <strong>{rupiah(item.harga)}</strong>
            <div className="row-actions">
              <Link className="icon-button" title="Edit menu" aria-label={'Edit ' + item.nama}
                to={'/kelola/' + item._id + '/edit'} state={{ back }}><Pencil size={16}/></Link>
              {punyaRole('admin') && <button className="icon-button delete" title="Hapus menu" aria-label={'Hapus ' + item.nama}
                onClick={() => { setTarget(item); setProblem(''); }}><Trash2 size={17}/></button>}
            </div>
          </div>)}
        </div>
        <Pagination meta={meta} page={menus.page} change={menus.changePage}/></>}
    </section>
    {target && <Modal title="Hapus menu?" busy={busy} close={() => setTarget(null)}>
      <p>Menu <b>{target.nama}</b> akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.</p>
      <Alert text={problem}/>
      <div className="actions end">
        <button className="btn outline" disabled={busy} onClick={() => setTarget(null)}>Batal</button>
        <button className="btn danger" disabled={busy} onClick={remove}>{busy ? 'Menghapus…' : 'Ya, hapus'}</button>
      </div>
    </Modal>}
  </>;
}
