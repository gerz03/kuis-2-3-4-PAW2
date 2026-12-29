import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { qs } from '../api';
import useApi from '../useApi';

export default function useMenus({ ids, limit = 9 } = {}) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const kategori = params.get('kategori') || '';
  const kota = params.get('kota') || '';
  const sort = params.get('sort') || '-createdAt';
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  const [draft, setDraft] = useState(q);
  const options = qs({ q, kategori, kota, sort, page, limit, ids: ids?.join(',') });
  const result = useApi(ids?.length === 0 ? null : '/menu' + options);
  const meta = ids?.length === 0 ? { data: [], total: 0 } : result.data;

  function filter(key, value) {
    setParams(current => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'page' && key !== 'view') next.delete('page');
      return next;
    }, { replace: key === 'q' });
  }
  useEffect(() => { setDraft(q); }, [q]);
  useEffect(() => {
    if (draft.trim() === q) return;
    const handle = setTimeout(() => filter('q', draft.trim()), 280);
    return () => clearTimeout(handle);
  }, [draft, q, params]);
  useEffect(() => {
    if (meta && meta.page === page && page > Math.max(1, meta.totalPages)) {
      filter('page', Math.max(1, meta.totalPages));
    }
  }, [meta, page]);

  function reset() {
    setDraft('');
    setParams({}, { replace: true });
  }
  function changePage(n) {
    filter('page', n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return { ...result, meta, draft, setDraft, kategori, kota, sort, filter, reset, page, changePage,
    view: params.get('view') === 'list' ? 'list' : 'grid' };
}
