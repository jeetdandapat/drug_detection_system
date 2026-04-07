// frontend/src/hooks/useSuspects.js
import { useState, useEffect, useCallback } from 'react';
import { getSuspects } from '../services/api';

export function useSuspects(filters = {}) {
  const [suspects, setSuspects] = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState(1);

  const fetchSuspects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSuspects({ ...filters, page, limit: 20 });
      setSuspects(res.data.data);
      setTotal(res.data.pagination.total);
    } catch (err) {
      console.error('useSuspects error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters), page]);

  useEffect(() => { fetchSuspects(); }, [fetchSuspects]);

  return { suspects, total, loading, page, setPage, refetch: fetchSuspects };
}
