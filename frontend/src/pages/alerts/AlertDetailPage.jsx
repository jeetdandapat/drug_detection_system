// frontend/src/pages/alerts/AlertDetailPage.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle, XCircle, User, Clock, Shield } from 'lucide-react';
import { getAlertById, acknowledgeAlert, resolveAlert } from '../../services/api';
import { format } from 'date-fns';
import clsx from 'clsx';
import toast from 'react-hot-toast';

export default function AlertDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alert, setAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resolveModal, setResolveModal] = useState(false);
  const [resolveForm, setResolveForm] = useState({ notes: '', outcome: 'resolved' });

  useEffect(() => {
    getAlertById(id)
      .then(res => setAlert(res.data.data))
      .catch(() => navigate('/dashboard/alerts'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAcknowledge = async () => {
    try {
      await acknowledgeAlert(id);
      toast.success('Alert acknowledged');
      setAlert(a => ({ ...a, status: 'acknowledged' }));
    } catch { toast.error('Failed'); }
  };

  const handleResolve = async () => {
    try {
      await resolveAlert(id, resolveForm);
      toast.success('Alert resolved');
      setAlert(a => ({ ...a, status: resolveForm.outcome === 'false_positive' ? 'false_positive' : 'resolved' }));
      setResolveModal(false);
    } catch { toast.error('Failed to resolve'); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-[#3641a0] border-t-transparent rounded-full" /></div>;
  if (!alert) return null;

  const sev = { critical: 'badge-critical', high: 'badge-high', medium: 'badge-medium', low: 'badge-low' };

  return (
    <div className="max-w-4xl space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/dashboard/alerts')} className="btn-ghost p-2"><ArrowLeft className="w-4 h-4" /></button>
        <div>
          <h1 className="text-xl font-bold font-display text-[#e6edf3]">{alert.title}</h1>
          <p className="text-[#8b949e] text-sm">Alert #{alert._id?.slice(-8)}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className={sev[alert.severity]}>{alert.severity}</span>
          <span className="text-xs px-2 py-1 rounded-full bg-[#21262d] text-[#8b949e]">{alert.status?.replace('_', ' ')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold text-[#e6edf3] mb-4">Alert Details</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {[
                ['Type', alert.type?.replace(/_/g, ' ')],
                ['Platform', alert.platform],
                ['Risk Score', `${alert.riskScore}/100`],
                ['AI Confidence', alert.aiConfidence ? `${Math.round(alert.aiConfidence * 100)}%` : 'N/A'],
                ['Detection Model', alert.detectionModel || 'N/A'],
                ['Created', format(new Date(alert.createdAt), 'dd MMM yyyy HH:mm')],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[#484f58]">{k}</dt>
                  <dd className="text-[#e6edf3] font-medium capitalize">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {alert.messageContent && (
            <div className="card p-5">
              <h2 className="font-semibold text-[#e6edf3] mb-3">Detected Message</h2>
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 font-mono text-sm text-[#e6edf3] break-words">
                {alert.messageContent}
              </div>
              {alert.keywords?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {alert.keywords.map(kw => (
                    <span key={kw} className="bg-red-900/20 border border-red-800/40 text-red-400 text-xs px-2 py-0.5 rounded">{kw}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Resolution notes */}
          {alert.resolutionNotes && (
            <div className="card p-5 border-green-800/30">
              <h2 className="font-semibold text-[#e6edf3] mb-2">Resolution Notes</h2>
              <p className="text-sm text-[#8b949e]">{alert.resolutionNotes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Suspect info */}
          {alert.suspect && (
            <div className="card p-5">
              <h2 className="font-semibold text-[#e6edf3] mb-3 flex items-center gap-2"><User className="w-4 h-4" /> Suspect</h2>
              <div className="space-y-2 text-sm">
                <p className="font-medium text-[#e6edf3]">@{alert.suspect.username}</p>
                <p className="text-[#8b949e]">Platform: <span className="text-[#e6edf3] capitalize">{alert.suspect.platform}</span></p>
                <p className="text-[#8b949e]">Risk: <span className="font-bold text-red-400">{alert.suspect.riskScore}/100</span></p>
                <button onClick={() => navigate(`/dashboard/suspects/${alert.suspect._id}`)} className="btn-primary w-full justify-center text-xs py-2 mt-1">
                  View Suspect Profile
                </button>
              </div>
            </div>
          )}

          {/* Station */}
          {alert.assignedTo && (
            <div className="card p-5">
              <h2 className="font-semibold text-[#e6edf3] mb-3 flex items-center gap-2"><Shield className="w-4 h-4" /> Assigned To</h2>
              <p className="text-sm text-[#e6edf3]">{alert.assignedTo.name}</p>
              <p className="text-xs text-[#484f58]">{alert.assignedTo.state}</p>
            </div>
          )}

          {/* Actions */}
          <div className="card p-5 space-y-2">
            <h2 className="font-semibold text-[#e6edf3] mb-3">Actions</h2>
            {alert.status === 'new' && (
              <button onClick={handleAcknowledge} className="btn-primary w-full justify-center text-sm">
                <CheckCircle className="w-4 h-4" /> Acknowledge
              </button>
            )}
            {['new', 'acknowledged', 'investigating'].includes(alert.status) && (
              <button onClick={() => setResolveModal(true)} className="w-full justify-center flex items-center gap-2 bg-green-900/20 border border-green-800/50 text-green-400 hover:bg-green-900/30 px-4 py-2 rounded-lg text-sm font-medium transition-all">
                <CheckCircle className="w-4 h-4" /> Resolve Alert
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Resolve Modal */}
      {resolveModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md">
            <h3 className="font-semibold text-[#e6edf3] mb-4">Resolve Alert</h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-[#8b949e] block mb-1.5">Outcome</label>
                <select className="input-field" value={resolveForm.outcome} onChange={e => setResolveForm(f => ({ ...f, outcome: e.target.value }))}>
                  <option value="resolved">Resolved - Action Taken</option>
                  <option value="false_positive">False Positive</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-[#8b949e] block mb-1.5">Resolution Notes</label>
                <textarea className="input-field h-24 resize-none" placeholder="Describe what action was taken..." value={resolveForm.notes} onChange={e => setResolveForm(f => ({ ...f, notes: e.target.value }))} />
              </div>
              <div className="flex gap-3 mt-2">
                <button onClick={() => setResolveModal(false)} className="btn-ghost flex-1 justify-center">Cancel</button>
                <button onClick={handleResolve} className="btn-primary flex-1 justify-center">Confirm</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
