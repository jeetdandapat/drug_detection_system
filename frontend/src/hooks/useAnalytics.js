// frontend/src/hooks/useAnalytics.js
import { useState, useEffect } from 'react';
import { getOverview, getTimeline, getRiskDistribution, getStateHeatmap } from '../services/api';

export function useAnalytics(days = 30) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getOverview(), getTimeline({ days }), getRiskDistribution(), getStateHeatmap()])
      .then(([ov, tl, rd, hm]) => {
        // pivot timeline by date
        const byDate = {};
        (tl.data.data || []).forEach(d => {
          const date = d._id.date;
          if (!byDate[date]) byDate[date] = { date };
          byDate[date][d._id.severity] = d.count;
        });
        setData({
          overview: ov.data.data,
          timeline: Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)),
          riskDistribution: rd.data.data,
          stateHeatmap: hm.data.data,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [days]);

  return { data, loading };
}
