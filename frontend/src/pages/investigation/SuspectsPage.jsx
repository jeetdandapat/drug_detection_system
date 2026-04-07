// frontend/src/pages/investigation/SuspectsPage.jsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Users, Search, Filter, RefreshCw, Ban, Flag, ChevronRight } from 'lucide-react';
import { getSuspects, blockSuspect, flagSuspect } from '../../services/api';
import { formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const PLATFORM_EMOJI = { telegram: '📨', instagram: '📸', facebook: '👤', whatsapp: '💬', twitter: '🐦', other: '🌐' };
const RISK_BAR_COLOR = (score) => score >= 80 ? '#ef4444' : score >= 60 ? '#f97316' : score >= 40 ? '#eab308' : '#22c55e';

function RiskScore({ score }) {
  return (
    <div className="flex items-center gap-2">
      <div className="risk-bar w-20">
        <div className="risk-bar-fill" style={{ width: `${score}%`, backgroundColor: RISK_BAR_COLOR(score) }} />
      </div>
      <span className="text-sm font-mono font-medium" style={{ color: RISK_BAR_COLOR(score) }}>{score}</span>
    </div>
  );
}

export default function SuspectsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [suspects, setSuspects] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const filters = {
    platform: searchParams.get('platform') || '',
    status: searchParams.get('status') || '',
    riskLevel: searchParams.get('riskLevel') || '',
  };

  const setFilter = (key, val) => {
    const params = new URLSearchParams(searchParams);
    if (val) params.set(key, val); else params.delete(key);
    setSearchParams(params);
    setPage(1);
  };

  const fetchSuspects = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getSuspects({ ...filters, search, page, limit: 20 });
      setSuspects(res.data.data);
      setTotal(res.data.pagination.total);
    } catch {} finally { setLoading(false); }
  }, [filters.platform, filters.status, filters.riskLevel, search, page]);

  useEffect(() => { fetchSuspects(); }, [fetchSuspects]);

  const handleBlock = async (e, id, username) => {
    e.stopPropagation();
    if (!confirm(`Block @${username}?`)) return;
    try {
      await blockSuspect(id);
      toast.success(`@${username} blocked`);
      fetchSuspects();
    } catch { toast.error('Failed to block'); }
  };

  const handleFlag = async (e, id) => {
    e.stopPropagation();
    try {
      await flagSuspect(id);
      toast.success('Suspect flagged for investigation');
      fetchSuspects();
    } catch { toast.error('Failed to flag'); }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#e6edf3] flex items-center gap-2">
            <Users className="w-6 h-6 text-[#6875f5]" /> Suspects
          </h1>
          <p className="text-[#8b949e] text-sm">{total} suspects detected</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58]" />
          <input type="text" placeholder="Search username..." className="input-field pl-9 py-1.5 text-sm" value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchSuspects()} />
        </div>
        {[
          { key: 'platform', opts: ['telegram', 'instagram', 'facebook', 'whatsapp'] },
          { key: 'status', opts: ['active', 'flagged', 'blocked', 'under_investigation'] },
          { key: 'riskLevel', opts: ['critical', 'high', 'medium', 'low'] },
        ].map(({ key, opts }) => (
          <select key={key} value={filters[key]} onChange={e => setFilter(key, e.target.value)}
            className="bg-[#161b22] border border-[#30363d] rounded-lg text-sm text-[#8b949e] px-3 py-1.5 focus:outline-none focus:border-[#3641a0]">
            <option value="">{key.charAt(0).toUpperCase() + key.slice(1)}</option>
            {opts.map(o => <option key={o} value={o}>{o.replace('_', ' ')}</option>)}
          </select>
        ))}
        <button onClick={fetchSuspects} className="btn-ghost py-1.5 px-3 text-sm"><RefreshCw className="w-3.5 h-3.5" /></button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#21262d] text-[#8b949e] text-xs uppercase tracking-wide">
                <th className="text-left px-5 py-3">Username</th>
                <th className="text-left px-5 py-3 hidden md:table-cell">Platform</th>
                <th className="text-left px-5 py-3">Risk Score</th>
                <th className="text-left px-5 py-3 hidden lg:table-cell">Status</th>
                <th className="text-left px-5 py-3 hidden lg:table-cell">Last Activity</th>
                <th className="text-right px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-[#21262d]">
                    <td colSpan={6} className="px-5 py-4"><div className="h-4 bg-[#21262d] rounded animate-pulse" /></td>
                  </tr>
                ))
              ) : suspects.map(suspect => (
                <tr key={suspect._id} className="table-row cursor-pointer" onClick={() => navigate(`/dashboard/suspects/${suspect._id}`)}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-[#21262d] rounded-full flex items-center justify-center text-xs text-[#8b949e] flex-shrink-0">
                        {suspect.username?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-[#e6edf3]">@{suspect.username}</p>
                        {suspect.displayName && <p className="text-xs text-[#484f58]">{suspect.displayName}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <span className="text-[#8b949e]">{PLATFORM_EMOJI[suspect.platform]} {suspect.platform}</span>
                  </td>
                  <td className="px-5 py-3.5"><RiskScore score={suspect.riskScore} /></td>
                  <td className="px-5 py-3.5 hidden lg:table-cell">
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full border', {
                      active: 'bg-blue-900/30 text-blue-400 border-blue-800/40',
                      flagged: 'bg-amber-900/30 text-amber-400 border-amber-800/40',
                      blocked: 'bg-red-900/30 text-red-400 border-red-800/40',
                      under_investigation: 'bg-purple-900/30 text-purple-400 border-purple-800/40',
                      cleared: 'bg-green-900/30 text-green-400 border-green-800/40',
                    }[suspect.status] || 'bg-[#21262d] text-[#8b949e] border-[#30363d]')}>
                      {suspect.status?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 hidden lg:table-cell text-[#484f58] text-xs">
                    {formatDistanceToNow(new Date(suspect.lastActivity || suspect.updatedAt), { addSuffix: true })}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {suspect.status !== 'blocked' && (
                        <button onClick={e => handleBlock(e, suspect._id, suspect.username)}
                          className="p-1.5 text-[#484f58] hover:text-red-400 hover:bg-red-900/20 rounded transition-colors" title="Block">
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {!['flagged', 'blocked'].includes(suspect.status) && (
                        <button onClick={e => handleFlag(e, suspect._id)}
                          className="p-1.5 text-[#484f58] hover:text-amber-400 hover:bg-amber-900/20 rounded transition-colors" title="Flag">
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button onClick={e => { e.stopPropagation(); navigate(`/dashboard/suspects/${suspect._id}`); }}
                        className="p-1.5 text-[#484f58] hover:text-[#e6edf3] hover:bg-[#21262d] rounded transition-colors">
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !suspects.length && (
            <div className="text-center py-12 text-[#484f58]">
              <Users className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No suspects found</p>
            </div>
          )}
        </div>
        {total > 20 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[#21262d] text-sm text-[#8b949e]">
            <span>{(page - 1) * 20 + 1}–{Math.min(page * 20, total)} of {total}</span>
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
