import Pagination from '../components/Pagination';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpDown, Bookmark, CakeSlice, ChevronDown, Cookie, CupSoda, Grid2X2, LayoutGrid,
  List, MapPin, Search, Soup, Utensils, X } from 'lucide-react';
import useApi from '../useApi';
import useMenus from '../hooks/useMenus';
import { useApp } from '../context/AppContext';
import { Loading, Notice, Photo, Save, rupiah } from '../components/Ui';

const sorts = { '-createdAt': 'Terbaru', 'createdAt': 'Terlama', 'nama': 'Nama A–Z',
  '-nama': 'Nama Z–A', 'harga': 'Termurah', '-harga': 'Termahal' };

function categoryIcon(name) {
  if (/minum|kopi|teh/i.test(name)) return CupSoda;
  if (/camil|snack|ringan/i.test(name)) return Cookie;
  if (/dessert|pencuci|kue/i.test(name)) return CakeSlice;
  if (/makan/i.test(name)) return Utensils;
  return Soup;
}

export function SearchBox({ menus, cities }) {
  return <div className="searchbox">
    <Search size={20}/>
    <input type="text" aria-label="Cari menu" placeholder="Cari nama menu..." maxLength={80}
      value={menus.draft} onChange={e => menus.setDraft(e.target.value)}/>
    {menus.draft && <button aria-label="Kosongkan pencarian" onClick={() => menus.setDraft('')}><X size={16}/></button>}
    {cities && <div className="picker location">
      <MapPin size={18}/><span>{menus.kota || 'Semua kota'}</span><ChevronDown size={15}/>
      <select aria-label="Pilih kota" value={menus.kota} onChange={e => menus.filter('kota', e.target.value)}>
        <option value="">Semua kota</option>
        {cities.map(city => <option key={city}>{city}</option>)}
      </select>
    </div>}
  </div>;
}

function MenuCard({ item }) {
  const loc = useLocation();
  return <article className="card">
    <Link to={'/sajian/' + item._id} state={{ back: loc.pathname + loc.search }}>
      <div className="picture"><Photo index={item.gambar}/></div>
      <div className="card-body">
        <div className="titleline"><h2>{item.nama}</h2><strong className="price">{rupiah(item.harga)}</strong></div>
        <div className="byline"><MapPin size={15}/><span>{item.alamat?.kota || 'Kota belum diisi'}</span>
          <i/>{item.kategoriId?.nama || 'Tanpa kategori'}</div>
      </div>
    </Link>
    <Save id={item._id}/>
  </article>;
}

export default function Catalog({ savedOnly = false }) {
  const { saved } = useApp();
  const menus = useMenus({ ids: savedOnly ? saved : undefined });
  const categories = useApi('/kategori');
  const cities = useApi('/kota');
  const { meta, filter, view, sort } = menus;
  const failed = [menus, categories, cities].find(r => r.error);
  const emptySaved = savedOnly && !menus.kota && !menus.kategori && !menus.draft;
  const search = <SearchBox menus={menus} cities={cities.data || []}/>;
  return <>
    {savedOnly ? <section className="page-heading">
      <div><h1><Bookmark size={29}/> Menu tersimpan</h1><p>Pilihan Anda di peramban ini.</p></div>{search}
    </section> : <section className="hero">
      <div className="hero-text">
        <span className="eyebrow">Katalog menu</span>
        <h1>Mau makan <em>apa?</em></h1>
        {search}
      </div>
      <img src="/sajian.png" alt="" fetchPriority="high"/>
    </section>}

    <div className="toolbar">
      <div className="categories" aria-label="Kategori menu">
        <button className="pill" aria-pressed={!menus.kategori} onClick={() => filter('kategori', '')}>
          <LayoutGrid size={16}/>Semua</button>
        {categories.data?.map(item => {
          const Icon = categoryIcon(item.nama);
          return <button key={item._id} className="pill" aria-pressed={menus.kategori === item.kode}
            onClick={() => filter('kategori', item.kode)}><Icon size={17}/>{item.nama}</button>;
        })}
      </div>
      <div className="display-tools">
        <div className="picker sort"><ArrowUpDown size={17}/>{sorts[sort] || 'Urutkan'}<ChevronDown size={15}/>
          <select aria-label="Urutkan menu" value={sort} onChange={e => filter('sort', e.target.value)}>
            {Object.entries(sorts).map(([value, title]) => <option value={value} key={value}>{title}</option>)}
          </select>
        </div>
        <div className="switch">
          <button aria-label="Tampilan kisi" aria-pressed={view === 'grid'} onClick={() => filter('view', '')}><Grid2X2 size={18}/></button>
          <button aria-label="Tampilan daftar" aria-pressed={view === 'list'} onClick={() => filter('view', 'list')}><List size={20}/></button>
        </div>
      </div>
    </div>
    {failed ? <Notice error={failed.error} retry={() => { menus.reload(); cities.reload(); categories.reload(); }}/>
      : menus.loading ? <Loading/> : !meta?.total ? <Notice>
        <h2>{emptySaved ? 'Belum ada menu tersimpan' : !menus.kota && !menus.kategori && !menus.draft ? 'Belum ada menu di database' : 'Menu tidak ditemukan'}</h2>
        {emptySaved ? <><p>Tekan ikon penanda pada menu yang ingin Anda simpan.</p>
          <Link className="btn dark" to="/">Jelajahi menu</Link></>
          : !menus.kota && !menus.kategori && !menus.draft ? <Link className="btn dark" to="/kelola">Kelola menu</Link>
          : <button className="btn outline" onClick={menus.reset}>Hapus filter</button>}
      </Notice> : <>
        <section className={'cards ' + view} aria-label="Daftar menu">
          {meta.data.map(item => <MenuCard key={item._id} item={item}/>)}
        </section>
        <Pagination meta={meta} page={menus.page} change={menus.changePage}/>
      </>}
  </>;
}
