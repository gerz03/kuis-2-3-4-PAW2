import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ meta, page, change }) {
  if (!meta || meta.totalPages < 2) return null;
  return <div className="pager">
    <button className="btn outline" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => change(page-1)}><ChevronLeft size={18}/></button>
    <span>Halaman {page} dari {meta.totalPages}</span>
    <button className="btn outline" aria-label="Halaman berikutnya" disabled={page >= meta.totalPages} onClick={() => change(page+1)}><ChevronRight size={18}/></button>
  </div>;
}

