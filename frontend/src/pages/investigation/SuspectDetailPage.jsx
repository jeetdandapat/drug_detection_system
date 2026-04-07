// frontend/src/pages/investigation/SuspectDetailPage.jsx
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ban, Flag, MessageSquare, Network, Activity, User, AlertTriangle, ExternalLink, Save } from 'lucide-react';
import { getSuspectById, getSuspectNetwork, blockSuspect, addNote } from '../../services/api';
import { formatDistanceToNow, format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const RISK_COLOR = s => s >= 80 ? 'text-red-400' : s >= 60 ? 'text-orange-400' : s >= 40 ? 'text-yellow-400' : 'text-green-400';
const RISK_BG = s => s >= 80 ? 'bg-red-900/20 border-red-800/50' : s >= 60 ? 'bg-orange-900/20 border-orange-800/50' : s >= 40 ? 'bg-yellow-900/20 border-yellow-800/50' : 'bg-green-900/20 border-green-800/50';

const PLATFORM_EMOJI = { telegram: '📨', instagram: '📸', facebook: '👤', whatsapp: '💬', twitter: '🐦', other: '🌐' };

export default function SuspectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [suspect, setSuspect] = useState(null);
  const [network, setNetwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    Promise.all([getSuspectById(id), getSuspectNetwork(id)])
      .then(([sRes, nRes]) => {
        setSuspect(sRes.data.data);
        setNetwork(nRes.data.data);
        setNote(sRes.data.data.investigationNotes || '');
      })
      .catch(() => navigate('/dashboard/suspects'))
      .finally(() => setLoading(false));
  }, [id]);

  // Draw network graph on canvas
  useEffect(() => {
    if (tab !== 'network' || !network || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { nodes, edges } = network;
    if (!nodes.length) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = 340;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Position nodes in a circle
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const positions = nodes.map((_, i) => ({
      x: i === 0 ? cx : cx + Math.cos((i / (nodes.length - 1)) * 2 * Math.PI) * 120,
      y: i === 0 ? cy : cy + Math.sin((i / (nodes.length - 1)) * 2 * Math.PI) * 120,
    }));

    // Draw edges
    edges.forEach(edge => {
      const fromIdx = nodes.findIndex(n => n.id?.toString() === edge.from?.toString());
      const toIdx = nodes.findIndex(n => n.id?.toString() === edge.to?.toString());
      if (fromIdx < 0 || toIdx < 0) return;
      ctx.beginPath();
      ctx.moveTo(positions[fromIdx].x, positions[fromIdx].y);
      ctx.lineTo(positions[toIdx].x, positions[toIdx].y);
      ctx.strokeStyle = '#30363d';
      ctx.lineWidth = Math.max(1, (edge.strength || 0.3) * 3);
      ctx.stroke();
    });

    // Draw nodes
    nodes.forEach((node, i) => {
      const pos = positions[i];
      const r = i === 0 ? 28 : 20;
      const score = node.riskScore || 0;
      const color = score >= 80 ? '#ef4444' : score >= 60 ? '#f97316' : score >= 40 ? '#eab308' : '#22c55e';

      // Outer ring
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r + 3, 0, Math.PI * 2);
      ctx.fillStyle = color + '30';
      ctx.fill();

      // Node circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#161b22';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // Label
      ctx.fillStyle = '#e6edf3';
      ctx.font = `${i === 0 ? 'bold ' : ''}11px Inter`;
      ctx.textAlign = 'center';
      ctx.fillText(`@${node.username?.slice(0, 10)}`, pos.x, pos.y + r + 14);

      // Risk score inside
      ctx.fillStyle = color;
      ctx.font = 'bold 10px monospace';
      ctx.fillText(node.riskScore, pos.x, pos.y + 4);
    });
  }, [tab, network]);

  const handleBlock = async () => {
    if (!confirm(`Block @${suspect.username}?`)) return;
    try {
      await blockSuspect(id, { notes: note });
      toast.success('Suspect blocked');
      setSuspect(s => ({ ...s, status: 'blocked' }));
    } catch { toast.error('Failed'); }
  };

  const handleSaveNote = async () => {
    setSaving(true);
    try {
      await addNote(id, { note });
      toast.success('Note saved');
    } catch { toast.error('Failed to save note'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-2 border-[#3641a0] border-t-transparent rounded-full" /></div>;
  if (!suspect) return null;

  const msgTimeline = suspect.detectedMessages?.map((m, i) => ({ index: i + 1, risk: m.riskScore })) || [];

  return (
    <div className="max-w-5xl space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate('/dashboard/suspects')} className="btn-ghost p-2 mt-1"><ArrowLeft className="w-4 h-4" /></button>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold font-display text-[#e6edf3]">@{suspect.username}</h1>
            <span className="text-[#8b949e] capitalize">{PLATFORM_EMOJI[suspect.platform]} {suspect.platform}</span>
            <span className={clsx('text-xs px-2 py-0.5 rounded-full border', RISK_BG(suspect.riskScore),' font-medium', RISK_COLOR(suspect.riskScore))}>
              Risk: {suspect.riskScore}/100 ({suspect.riskLevel})
            </span>
          </div>
          {suspect.displayName && <p className="text-[#484f58] text-sm mt-0.5">{suspect.displayName}</p>}
        </div>
        <div className="flex items-center gap-2">
          {suspect.status !== 'blocked' && (
            <button onClick={handleBlock} className="btn-danger text-sm py-1.5">
              <Ban className="w-4 h-4" /> Block
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#161b22] border border-[#30363d] rounded-xl p-1 w-fit">
        {[['overview', 'Overview'], ['messages', 'Messages'], ['network', 'Network Graph'], ['notes', 'Investigation Notes']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={clsx('px-4 py-1.5 rounded-lg text-sm font-medium transition-all', tab === key ? 'bg-[#3641a0] text-white' : 'text-[#8b949e] hover:text-[#e6edf3]')}>
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            {/* Profile info */}
            <div className="card p-5">
              <h2 className="font-semibold text-[#e6edf3] mb-4 flex items-center gap-2"><User className="w-4 h-4" /> Profile</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {[
                  ['Username', `@${suspect.username}`],
                  ['Platform', suspect.platform],
                  ['Status', suspect.status?.replace('_', ' ')],
                  ['First Detected', format(new Date(suspect.firstDetected || suspect.createdAt), 'dd MMM yyyy')],
                  ['Last Activity', formatDistanceToNow(new Date(suspect.lastActivity || suspect.updatedAt), { addSuffix: true })],
                  ['Total Messages', suspect.totalMessages || suspect.detectedMessages?.length || 0],
                  ['Keywords Found', suspect.keywords?.length || 0],
                  ['Connected Accounts', suspect.connectedAccounts?.length || 0],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[#484f58]">{k}</dt>
                    <dd className="text-[#e6edf3] font-medium capitalize">{v}</dd>
                  </div>
                ))}
              </dl>
              {suspect.bio && <div className="mt-4 pt-4 border-t border-[#21262d]"><p className="text-xs text-[#8b949e] italic">"{suspect.bio}"</p></div>}
            </div>

            {/* Risk timeline */}
            {msgTimeline.length > 1 && (
              <div className="card p-5">
                <h2 className="font-semibold text-[#e6edf3] mb-4 flex items-center gap-2"><Activity className="w-4 h-4" /> Risk Score Trend</h2>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={msgTimeline}>
                    <XAxis dataKey="index" tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3' }} />
                    <Line type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className={clsx('card p-5 border', RISK_BG(suspect.riskScore))}>
              <p className="text-xs text-[#8b949e] mb-1">Overall Risk Score</p>
              <div className={clsx('text-5xl font-bold font-mono', RISK_COLOR(suspect.riskScore))}>{suspect.riskScore}</div>
              <div className="risk-bar mt-3">
                <div className="risk-bar-fill" style={{ width: `${suspect.riskScore}%`, backgroundColor: RISK_COLOR(suspect.riskScore).replace('text-', '').replace('400', '500') }} />
              </div>
              <p className={clsx('text-sm font-medium capitalize mt-2', RISK_COLOR(suspect.riskScore))}>{suspect.riskLevel} Risk</p>
            </div>

            {suspect.keywords?.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold text-[#e6edf3] mb-3">Detected Keywords</h3>
                <div className="flex flex-wrap gap-1.5">
                  {suspect.keywords.slice(0, 15).map(kw => (
                    <span key={kw} className="bg-red-900/20 border border-red-800/40 text-red-400 text-xs px-2 py-0.5 rounded">{kw}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-[#21262d] flex items-center justify-between">
            <h2 className="font-semibold text-[#e6edf3]">Detected Messages ({suspect.detectedMessages?.length || 0})</h2>
          </div>
          <div className="divide-y divide-[#21262d]">
            {suspect.detectedMessages?.map((msg, i) => (
              <div key={i} className="px-5 py-4 hover:bg-[#21262d]/50 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="font-mono text-sm text-[#e6edf3] bg-[#0d1117] rounded-lg p-3 break-words">{msg.content}</div>
                    {msg.keywords?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {msg.keywords.map(kw => <span key={kw} className="bg-red-900/20 text-red-400 border border-red-800/30 text-xs px-1.5 py-0.5 rounded">{kw}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className={clsx('text-lg font-bold font-mono', RISK_COLOR(msg.riskScore || 0))}>{msg.riskScore || 0}</div>
                    <div className="text-xs text-[#484f58]">{msg.detectedAt ? formatDistanceToNow(new Date(msg.detectedAt), { addSuffix: true }) : ''}</div>
                    <div className="text-xs text-[#484f58] capitalize mt-0.5">{PLATFORM_EMOJI[msg.platform]} {msg.platform}</div>
                  </div>
                </div>
              </div>
            ))}
            {!suspect.detectedMessages?.length && (
              <div className="text-center py-12 text-[#484f58]"><MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" /><p>No messages recorded</p></div>
            )}
          </div>
        </div>
      )}

      {tab === 'network' && (
        <div className="card p-5">
          <h2 className="font-semibold text-[#e6edf3] mb-1 flex items-center gap-2"><Network className="w-4 h-4" /> Connection Network</h2>
          <p className="text-xs text-[#484f58] mb-4">{network?.nodes?.length || 0} nodes · {network?.edges?.length || 0} connections</p>
          <canvas ref={canvasRef} className="w-full rounded-lg bg-[#0d1117] border border-[#21262d]" style={{ height: 340 }} />
          {network?.nodes?.length === 1 && <p className="text-center text-[#484f58] text-sm mt-4">No known connections for this suspect</p>}
          {/* Connected accounts list */}
          {suspect.connectedAccounts?.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#e6edf3] mb-3">Connected Accounts</h3>
              <div className="space-y-2">
                {suspect.connectedAccounts.map((acc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-[#0d1117] rounded-lg text-sm">
                    <span className="text-[#e6edf3]">{PLATFORM_EMOJI[acc.platform]} @{acc.username}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#484f58] capitalize">{acc.relationship}</span>
                      <span className="text-xs bg-[#21262d] px-2 py-0.5 rounded text-[#8b949e]">Strength: {Math.round((acc.connectionStrength || 0) * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'notes' && (
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold text-[#e6edf3]">Investigation Notes</h2>
          <textarea className="input-field h-48 resize-none font-mono text-sm" placeholder="Add investigation notes, observations, findings..." value={note} onChange={e => setNote(e.target.value)} />
          <div className="flex justify-end">
            <button onClick={handleSaveNote} disabled={saving} className="btn-primary">
              <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
