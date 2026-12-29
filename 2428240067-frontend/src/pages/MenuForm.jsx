import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { Alert, Back, Field, Loading, Notice, Photo, pictures } from '../components/Ui';
import { useApp } from '../context/AppContext';
import { api, messageOf } from '../api';
import useApi from '../useApi';
import { validateMenu } from '../../shared/validation';
import CategoryDialog from '../components/CategoryDialog';
import { useAuth } from '../auth';
import { keForm, keBody } from '../menuData';

export default function MenuForm() {
  const { id } = useParams();
  const { state } = useLocation();
  const back = state?.back || '/kelola';
  const navigate = useNavigate();
  const { punyaRole } = useAuth();
  const { notify } = useApp();
  const categories = useApi('/kategori');
  const item = useApi(id ? '/menu/' + encodeURIComponent(id) : null);
  const [form, setForm] = useState(() => keForm());
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (item.data) setForm(keForm(item.data));
  }, [item.data]);

  function field(name) {
    const [parent, key] = name.split('.');
    return {
      name, value: key ? form[parent][key] : form[parent], error: errors[name], required: true,
      onChange(event) {
        const value = event.target.value;
        // Menyalin alamat agar perubahan kota tidak menghilangkan nilai jalan.
        setForm(prev => key
          ? { ...prev, alamat: { ...prev.alamat, [key]: value } }
          : { ...prev, [name]: value });
        setErrors(prev => ({ ...prev, [name]: '' }));
        setError('');
      },
    };
  }

  async function submit(event) {
    event.preventDefault();
    const invalid = validateMenu(form);
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      event.currentTarget.elements.namedItem(Object.keys(invalid)[0])?.focus();
      return;
    }
    setBusy(true);
    try {
      const payload = keBody(form);
      if (id) await api.put('/menu/' + id, payload);
      else await api.post('/menu', payload);
      notify(id ? 'Perubahan menu disimpan.' : 'Menu baru ditambahkan.');
      navigate(back, { replace: true });
    } catch (err) { setError(messageOf(err)); }
    finally { setBusy(false); }
  }

  const failed = item.error ? item : categories.error ? categories : null;
  return <div className="editor">
    <Back to={back}>Kembali ke kelola menu</Back>
    {failed ? <Notice error={failed.error} retry={failed.reload}/> :
      item.loading || categories.loading ? <Loading/> :
      <section className="panel">
        <h1>{id ? 'Edit menu' : 'Tambah menu'}</h1>
        <form onSubmit={submit} noValidate>
          <div className="pair">
            <Field label="Nama menu" {...field('nama')} maxLength={80} placeholder="Misalnya Soto ayam"/>
            <Field label="Harga (Rp)" {...field('harga')} inputMode="numeric" placeholder="Contoh 18000" maxLength={12}/>
          </div>
          <div className="category-selection">
            <Field label="Kategori" {...field('kategoriId')} options={<>
              <option value="">Pilih kategori</option>
              {categories.data?.map(cat => <option key={cat._id} value={cat._id}>{cat.nama}</option>)}
            </>}/>
            {punyaRole('admin') && <button className="new-category"  type="button" onClick={() => setAdding(true)}><Plus size={14}/>Kategori baru</button>}
            {!categories.data?.length && <small>{punyaRole('admin') ? 'Klik Kategori baru untuk menambahkan kategori pertama.' : 'Belum ada kategori. Minta admin membuat kategori dahulu.'}</small>}
          </div>
          <div className="pair">
            <Field label="Alamat jalan" {...field('alamat.jalan')} maxLength={150} placeholder="Jl. Merdeka No. 5"/>
            <Field label="Kota" {...field('alamat.kota')} maxLength={60} placeholder="Palembang"/>
          </div>
          <fieldset>
            <legend>Gambar menu <small>(opsional)</small></legend>
            <div className="choices">
              {[null, ...pictures.keys()].map(index => {
                const label = pictures[index] || 'Tanpa gambar';
                return <button title={label} key={label} aria-label={label} type="button" aria-pressed={form.gambar === index}
                  onClick={() => setForm({ ...form, gambar: index })}>
                  <Photo index={index}/>{form.gambar === index && <span><Check size={13}/></span>}
                </button>;
              })}
            </div>
            <small>{pictures[form.gambar] || 'Tanpa gambar'}</small>
          </fieldset>
          <Alert text={error}/>
          <div className="actions end">
            <Link className="btn outline" to={back}>Batal</Link>
            <button disabled={busy} className="btn primary">{busy ? 'Menyimpan…' : id ? 'Simpan perubahan' : 'Simpan menu'}</button>
          </div>
        </form>
      </section>}
    {adding && <CategoryDialog close={() => setAdding(false)} onCreated={cat => {
      categories.reload();
      setForm(prev => ({ ...prev, kategoriId: cat._id }));
      setErrors(prev => ({ ...prev, kategoriId: '' }));
    }}/>}
  </div>;
}
