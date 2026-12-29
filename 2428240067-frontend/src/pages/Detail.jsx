import { Link, useLocation, useParams } from 'react-router-dom';
import { MapPin, Pencil } from 'lucide-react';
import useApi from '../useApi';
import { useAuth } from '../auth';
import { Back, Loading, Notice, Photo, Save, rupiah } from '../components/Ui';

export default function Detail() {
  const { id } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const { data, error, reload } = useApi('/menu/' + encodeURIComponent(id));
  const address = [data?.alamat?.jalan, data?.alamat?.kota].filter(Boolean).join(', ');
  return <div className="detail">
    <Back to={state?.back || '/'}>Kembali ke daftar menu</Back>
    {error ? <Notice error={error} retry={reload}/> : !data ? <Loading/> :
      <article className="panel detail-panel">
        <div className="picture"><Photo index={data.gambar}/></div>
        <div className="detail-copy">
          <span className="eyebrow">{data.kategoriId?.nama || 'Tanpa kategori'}</span>
          <h1>{data.nama}</h1>
          <strong className="price">{rupiah(data.harga)}</strong>
          <div className="address"><MapPin size={20}/><div><b>Alamat</b><p>{address || 'Alamat belum diisi'}</p></div></div>
          <div className="actions">
            <Save id={data._id} label/>
            {user && <Link className="btn dark" to={'/kelola/' + id + '/edit'}><Pencil size={16}/>Edit menu</Link>}
          </div>
        </div>
      </article>}
  </div>;
}
