import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api, messageOf } from '../api';
import useApi from '../useApi';
import { Alert, Back, Loading, Modal, Notice } from '../components/Ui';
import CategoryDialog from '../components/CategoryDialog';
import { useApp } from '../context/AppContext';

export default function Kategori() {
  const { data, error, loading, reload } = useApi('/kategori');
  const { notify } = useApp();
  const [edit, setEdit] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  async function konfirmasiHapus() {
    setBusy(true);
    try {
      await api.delete('/kategori/' + hapus._id);
      setHapus(null);
      reload();
      notify('Kategori dihapus.');
    } catch (err) { setProblem(messageOf(err)); }
    finally { setBusy(false); }
  }

  return <>
    <Back to="/kelola">Kembali ke kelola menu</Back>
    <section className="page-heading">
      <div><h1>Kelola kategori</h1><p>Hanya kategori yang belum dipakai menu yang dapat dihapus.</p></div>
      <button className="btn primary" onClick={() => setEdit({})}><Plus size={18}/>Tambah kategori</button>
    </section>
    <section className="manage panel">
      {loading ? <Loading/> : error ? <Notice error={error} retry={reload}/> : !data?.length ?
        <Notice>Belum ada kategori. Tambahkan satu kategori untuk mulai membuat menu.</Notice> :
        data.map(cat => <div className="category-row" key={cat._id}>
          <span>{cat.kode}</span><strong>{cat.nama}</strong>
          <div className="row-actions">
            <button className="icon-button" aria-label={'Edit ' + cat.nama} onClick={() => setEdit(cat)}><Pencil size={16}/></button>
            <button className="icon-button delete" aria-label={'Hapus ' + cat.nama}
              onClick={() => { setHapus(cat); setProblem(''); }}><Trash2 size={17}/></button>
          </div>
        </div>)}
    </section>
    {edit && <CategoryDialog current={edit} close={() => setEdit(null)} onCreated={reload}/>}
    {hapus && <Modal title="Hapus kategori?" close={() => setHapus(null)} busy={busy}>
      <p>Kategori <b>{hapus.nama}</b> akan dihapus permanen.</p>
      <Alert text={problem}/>
      <div className="actions end">
        <button className="btn outline" disabled={busy} onClick={() => setHapus(null)}>Batal</button>
        <button className="btn danger" disabled={busy} onClick={konfirmasiHapus}>Ya, hapus</button>
      </div>
    </Modal>}
  </>;
}
