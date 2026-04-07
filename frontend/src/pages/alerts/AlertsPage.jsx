// frontend/src/pages/alerts/AlertsPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, Filter, Search, RefreshCw, CheckCircle, Eye } from 'lucide-react';
import { getAlerts, acknowledgeAlert } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const SEVERITY_CONFIG = {
  critical: { cls: 'badge-critical', dot: 'bg-red-500' },
  high: { cls: 'badge-high', dot: 'bg-orange-500' },
  medium: { cls: 'badge-medium', dot: 'bg-yellow-500' },
  low: { cls: 'badge-low', dot: 'bg-green-500' },
};

const PLATFORM_ICONS = { telegram: '📨', instagram: '📸', facebook: '👤', whatsapp: '💬', twitter: '🐦', other: '🌐' };

export default function AlertsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { liveAlerts } = useSocket();
  const [alerts, setAlerts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const filters = {
    severity: searchParams.get('severity') || '',
    status: searchParams.get('status') || '',
    platform: searchParams.get('platform') || '',
  };

  const setFilter = (key, val) => {
    const params = new URLSearchParams(searchParams);
    if (val) params.set(key, val); else params.delete(key);
    setSearchParams(params);
    setPage(1);
  };

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAlerts({ ...filters, page, limit: 20 });
      setAlerts(res.data.data);
      setTotal(res.data.pagination.total);
    } catch {}
    finally { setLoading(false); }
  }, [filters.severity, filters.status, filters.platform, page]);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  // Merge live alerts
  useEffect(() => {
    if (liveAlerts.length > 0) fetchAlerts();
  }, [liveAlerts.length]);

  const handleAcknowledge = async (e, id) => {
    e.stopPropagation();
    try {
      await acknowledgeAlert(id);
      toast.success('Alert acknowledged');
      fetchAlerts();
    } catch { toast.error('Failed to acknowledge'); }
  };

  const FilterBar = () => (
    <div className="flex flex-wrap items-center gap-2">
      {[
        { key: 'severity', label: 'Severity', opts: ['critical', 'high', 'medium', 'low'] },
        { key: 'status', label: 'Status', opts: ['new', 'acknowledged', 'investigating', 'resolved'] },
        { key: 'platform', label: 'Platform', opts: ['telegram', 'instagram', 'facebook', 'whatsapp'] },
      ].map(({ key, label, opts }) => (
        <select key={key} value={filters[key]} onChange={e => setFilter(key, e.target.value)}
          className="bg-[#161b22] border border-[#30363d] rounded-lg text-sm text-[#8b949e] px-3 py-1.5 focus:outline-none focus:border-[#3641a0]">
          <option value="">{label}</option>
          {opts.map(o => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
        </select>
      ))}
      <button onClick={fetchAlerts} className="btn-ghost py-1.5 px-3 text-sm">
        <RefreshCw className="w-3.5 h-3.5" /> Refresh
      </button>
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#e6edf3] flex items-center gap-2">
            <Bell className="w-6 h-6 text-[#6875f5]" /> Alerts
          </h1>
          <p className="text-[#8b949e] text-sm">{total} total alerts</p>
        </div>
      </div>

      <FilterBar />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#21262d] text-[#8b949e] text-xs uppercase tracking-wide">
                <th className="text-left px-5 py-3 font-medium">Alert</th>
                <th className="text-left px-5 py-3 font-medium hidden md:table-cell">Platform</th>
                <th className="text-left px-5 py-3 font-medium">Severity</th>
                <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Status</th>
                <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Time</th>
                <th className="text-right px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-[#21262d]">
                    <td colSpan={6} className="px-5 py-3"><div className="h-4 bg-[#21262d] rounded animate-pulse" /></td>
                  </tr>
                ))
              ) : alerts.map(alert => {
                const sev = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.low;
                return (
                  <tr key={alert._id} className="table-row cursor-pointer" onClick={() => navigate(`/dashboard/alerts/${alert._id}`)}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', sev.dot)} />
                        <div>
                          <p className="font-medium text-[#e6edf3]">{alert.title}</p>
                          {alert.suspect && <p className="text-xs text-[#484f58]">@{alert.suspect.username}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell">
                      <span className="text-[#8b949e]">{PLATFORM_ICONS[alert.platform] || '🌐'} {alert.platform}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={sev.cls}>{alert.severity}</span>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell">
                      <span className={clsx('text-xs px-2 py-0.5 rounded-full', { new: 'bg-blue-900/30 text-blue-400', acknowledged: 'bg-purple-900/30 text-purple-400', investigating: 'bg-amber-900/30 text-amber-400', resolved: 'bg-green-900/30 text-green-400', false_positive: 'bg-gray-800 text-gray-400' }[alert.status] || 'bg-[#21262d] text-[#8b949e]')}>
                        {alert.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell text-[#484f58] text-xs">
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {alert.status === 'new' && (
                          <button onClick={e => handleAcknowledge(e, alert._id)} className="text-xs bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] px-2 py-1 rounded" title="Acknowledge">
                            <CheckCircle className="w-3.5 h-3.5 inline" />
                          </button>
                        )}
                        <button onClick={e => { e.stopPropagation(); navigate(`/dashboard/alerts/${alert._id}`); }} className="text-xs bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] px-2 py-1 rounded">
                          <Eye className="w-3.5 h-3.5 inline" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && !alerts.length && (
            <div className="text-center py-12 text-[#484f58]">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No alerts found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {total > 20 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#21262d] text-sm text-[#8b949e]">
            <span>Showing {(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total}</span>
            <div className="flex gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-ghost py-1 disabled:opacity-30">← Prev</button>
              <button disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)} className="btn-ghost py-1 disabled:opacity-30">Next →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
