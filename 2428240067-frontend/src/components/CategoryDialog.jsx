import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { api, messageOf } from '../api';
import { validateCategory } from '../../shared/validation';
import { Alert, Field, Modal } from './Ui';

export default function CategoryDialog({ close, onCreated, current = {} }) {
  const { notify } = useApp();
  const [data, setData] = useState({ nama: current.nama || '', kode: current.kode || '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const invalid = validateCategory(data);
    setErrors(invalid);
    if (Object.keys(invalid).length) return;
    setBusy(true);
    try {
      const res = current._id ? await api.put('/kategori/' + current._id, data) : await api.post('/kategori', data);
      onCreated?.(res.data);
      close();
      notify(current._id ? 'Kategori diperbarui.' : 'Kategori ditambahkan.');
    } catch (err) { setError(messageOf(err)); }
    finally { setBusy(false); }
  }

  return <Modal title={current._id ? 'Edit kategori' : 'Tambah kategori'} busy={busy} close={close}>
    <form onSubmit={submit} noValidate>
      <Field label="Kode kategori" name="kode" autoComplete="off" placeholder="Misalnya SFD"
        value={data.kode} onChange={e => setData({ ...data, kode: e.target.value.toUpperCase() })} error={errors.kode}/>
      <Field label="Nama kategori" name="namaKategori" placeholder="Misalnya Hidangan laut"
        value={data.nama} onChange={e => setData({ ...data, nama: e.target.value })} error={errors.nama}/>
      <Alert text={error}/>
      <div className="actions end">
        <button className="btn outline" type="button" disabled={busy} onClick={close}>Batal</button>
        <button className="btn dark" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan kategori'}</button>
      </div>
    </form>
  </Modal>;
}

