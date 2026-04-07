// frontend/src/hooks/useAlerts.js
import { useState, useEffect, useCallback } from 'react';
import { getAlerts, getAlertStats } from '../services/api';

export function useAlerts(filters = {}) {
  const [alerts, setAlerts]   = useState([]);
  const [stats, setStats]     = useState(null);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage]       = useState(1);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const [alertsRes, statsRes] = await Promise.all([
        getAlerts({ ...filters, page, limit: 20 }),
        getAlertStats()
      ]);
      setAlerts(alertsRes.data.data);
      setTotal(alertsRes.data.pagination.total);
      setStats(statsRes.data.data);
    } catch (err) {
      console.error('useAlerts error:', err);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters), page]);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  return { alerts, stats, total, loading, page, setPage, refetch: fetchAlerts };
}
