// frontend/src/pages/stations/StationsPage.jsx
import { useState, useEffect } from 'react';
import { Building2, CheckCircle, XCircle, Clock, Search, RefreshCw, ChevronDown } from 'lucide-react';
import { getAllStations, getPendingStations, approveStation, rejectStation } from '../../services/api';
import { format } from 'date-fns';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending: { cls: 'bg-amber-900/30 text-amber-400 border-amber-800/40', label: 'Pending' },
  under_review: { cls: 'bg-blue-900/30 text-blue-400 border-blue-800/40', label: 'Under Review' },
  approved: { cls: 'bg-green-900/30 text-green-400 border-green-800/40', label: 'Approved' },
  rejected: { cls: 'bg-red-900/30 text-red-400 border-red-800/40', label: 'Rejected' },
};

export default function StationsPage() {
  const [tab, setTab] = useState('pending');
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchStations = async () => {
    setLoading(true);
    try {
      const fn = tab === 'pending' ? getPendingStations : getAllStations;
      const params = tab !== 'pending' ? { status: tab === 'all' ? undefined : tab, state: stateFilter || undefined } : {};
      const res = await fn(params);
      setStations(res.data.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchStations(); }, [tab, stateFilter]);

  const handleApprove = async (id, name) => {
    if (!confirm(`Approve registration for ${name}?`)) return;
    setActionLoading(id);
    try {
      await approveStation(id);
      toast.success(`${name} approved. Credentials sent via email.`);
      fetchStations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    } finally { setActionLoading(null); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please provide a reason'); return; }
    setActionLoading(rejectModal._id);
    try {
      await rejectStation(rejectModal._id, { reason: rejectReason });
      toast.success('Station registration rejected');
      setRejectModal(null);
      setRejectReason('');
      fetchStations();
    } catch { toast.error('Failed to reject'); }
    finally { setActionLoading(null); }
  };

  const filtered = stations.filter(s =>
    (!search || s.name?.toLowerCase().includes(search.toLowerCase()) || s.district?.toLowerCase().includes(search.toLowerCase()))
  );

  const tabs = [
    { key: 'pending', label: 'Pending Approval' },
    { key: 'approved', label: 'Approved' },
    { key: 'rejected', label: 'Rejected' },
    { key: 'all', label: 'All Stations' },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#e6edf3] flex items-center gap-2">
            <Building2 className="w-6 h-6 text-[#6875f5]" /> Police Stations
          </h1>
          <p className="text-[#8b949e] text-sm">{stations.length} stations in current view</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#161b22] border border-[#30363d] rounded-xl p-1 w-fit">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all', tab === t.key ? 'bg-[#3641a0] text-white' : 'text-[#8b949e] hover:text-[#e6edf3]')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58]" />
          <input type="text" placeholder="Search stations..." className="input-field pl-9 py-1.5 text-sm w-56" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={fetchStations} className="btn-ghost py-1.5 px-3 text-sm"><RefreshCw className="w-3.5 h-3.5" /></button>
      </div>

      {/* Stations grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="card h-40 animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(station => {
            const statusCfg = STATUS_CONFIG[station.registrationStatus] || STATUS_CONFIG.pending;
            return (
              <div key={station._id} className="card p-5 card-hover">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-[#e6edf3] truncate">{station.name}</h3>
                      <span className={clsx('text-xs px-2 py-0.5 rounded-full border', statusCfg.cls)}>{statusCfg.label}</span>
                    </div>
                    <p className="text-sm text-[#8b949e] mt-0.5">{station.state} {station.district ? `· ${station.district}` : ''}</p>
                  </div>
                </div>

                <div className="space-y-1 text-sm text-[#8b949e] mb-4">
                  <p className="truncate">{station.address}</p>
                  <p>{station.officialEmail}</p>
                  <p>{station.phone}</p>
                  {station.registrationData?.submittedBy && (
                    <p className="text-[#484f58] text-xs">
                      Submitted by: {station.registrationData.submittedBy} ({station.registrationData.designation})
                      {station.registrationData.submittedAt && ` · ${format(new Date(station.registrationData.submittedAt), 'dd MMM yyyy')}`}
                    </p>
                  )}
                </div>

                {station.registrationStatus === 'pending' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleApprove(station._id, station.name)} disabled={actionLoading === station._id}
                      className="flex-1 flex items-center justify-center gap-2 bg-green-900/20 border border-green-800/50 text-green-400 hover:bg-green-900/30 px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50">
                      {actionLoading === station._id ? <span className="animate-spin w-3.5 h-3.5 border-2 border-green-400 border-t-transparent rounded-full" /> : <CheckCircle className="w-3.5 h-3.5" />}
                      Approve & Send Credentials
                    </button>
                    <button onClick={() => setRejectModal(station)} className="flex items-center gap-1.5 bg-red-900/20 border border-red-800/50 text-red-400 hover:bg-red-900/30 px-3 py-2 rounded-lg text-sm transition-all">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}

                {station.registrationStatus === 'approved' && (
                  <div className="text-xs text-green-400/70 flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3" />
                    Approved {station.approvalDate ? format(new Date(station.approvalDate), 'dd MMM yyyy') : ''}
                    {station.stationCode && <span className="font-mono text-[#484f58] ml-2">Code: {station.stationCode}</span>}
                  </div>
                )}

                {station.registrationStatus === 'rejected' && station.rejectionReason && (
                  <p className="text-xs text-red-400/70">Reason: {station.rejectionReason}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loading && !filtered.length && (
        <div className="text-center py-12 text-[#484f58]">
          <Building2 className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p>No stations found</p>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md">
            <h3 className="font-semibold text-[#e6edf3] mb-1">Reject Registration</h3>
            <p className="text-sm text-[#8b949e] mb-4">{rejectModal.name}</p>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[#8b949e] block mb-1.5">Reason for rejection *</label>
                <textarea className="input-field h-24 resize-none" placeholder="Explain why this registration is being rejected..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
              </div>
              <div className="flex gap-3">
                <button onClick={() => { setRejectModal(null); setRejectReason(''); }} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button onClick={handleReject} disabled={actionLoading === rejectModal._id} className="btn-danger flex-1 justify-center">
                  {actionLoading === rejectModal._id ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
