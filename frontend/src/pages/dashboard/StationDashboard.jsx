// frontend/src/pages/dashboard/StationDashboard.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, ShieldAlert, Ban, Activity,
  Send, Instagram, Facebook, MessageCircle, Twitter,
  Clock, ChevronRight, AlertTriangle, TrendingUp,
} from 'lucide-react';
import { getStationDashboardStats } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { format, formatDistanceToNow } from 'date-fns';
import clsx from 'clsx';
import AIDrugAnalysisCard from '../../components/analysis/AIDrugAnalysisCard';

const PLATFORM_CFG = {
  telegram:  { icon: Send,          color: '#0ea5e9' },
  instagram: { icon: Instagram,     color: '#ec4899' },
  facebook:  { icon: Facebook,      color: '#3b82f6' },
  whatsapp:  { icon: MessageCircle, color: '#22c55e' },
  twitter:   { icon: Twitter,       color: '#38bdf8' },
};

const SEV_COLOR = { critical:'#ef4444', high:'#f97316', medium:'#eab308', low:'#22c55e' };

function StatCard({ icon:Icon, label, value, sub, accent=false, pulse=false, onClick }) {
  return (
    <div onClick={onClick}
      className={clsx(
        'bg-white border rounded-xl px-4 py-4 flex flex-col gap-1 transition-all',
        pulse   ? 'border-red-200 shadow-sm shadow-red-50' : 'border-slate-200',
        onClick ? 'cursor-pointer hover:shadow-md hover:border-slate-300' : '',
      )}>
      <div className="flex items-center justify-between mb-2">
        <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center', accent ? 'bg-slate-800':'bg-slate-100')}>
          <Icon className={clsx('w-4 h-4', accent ? 'text-white':'text-slate-600')} />
        </div>
        {pulse && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
      </div>
      <div className="text-xl font-bold text-slate-800 tabular-nums">{value ?? '—'}</div>
      <div className="text-xs font-medium text-slate-500">{label}</div>
      {sub && <div className="text-xs text-slate-400">{sub}</div>}
    </div>
  );
}

export default function StationDashboard() {
  const navigate = useNavigate();
  const { liveAlerts } = useSocket();
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStationDashboardStats()
      .then(r => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const suspectMap = Object.fromEntries((stats?.suspects || []).map(s => [s._id, s.count]));
  const alertMap   = Object.fromEntries((stats?.alerts   || []).map(a => [a._id, a.count]));
  const totalSuspects = Object.values(suspectMap).reduce((a, b) => a + b, 0);

  if (loading) return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl h-28 animate-pulse" />
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Station Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {format(new Date(), 'EEEE, dd MMMM yyyy')} · Real-time monitoring active
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-white border border-slate-200 px-3 py-1.5 rounded-lg">
          <Clock className="w-3 h-3" />
          {format(new Date(), 'HH:mm')}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users}      label="Total Suspects"  value={totalSuspects}           accent
          onClick={() => navigate('/dashboard/suspects')} />
        <StatCard icon={Activity}   label="Active Cases"    value={suspectMap['active'] || 0}
          sub="Under monitoring"    onClick={() => navigate('/dashboard/suspects?status=active')} />
        <StatCard icon={Ban}        label="Blocked Users"   value={suspectMap['blocked'] || 0}
          sub="Permanently flagged" onClick={() => navigate('/dashboard/suspects?status=blocked')} />
        <StatCard icon={ShieldAlert} label="Open Alerts"   value={alertMap['new'] || 0}
          pulse={(alertMap['new']||0) > 0} sub={(alertMap['new']||0) > 0 ? 'Needs attention':'All clear'}
          onClick={() => navigate('/dashboard/alerts?status=new')} />
      </div>

      {/* Main grid — left stats | right AI card */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

        {/* ── Left: platform + severity + recent alerts ── */}
        <div className="xl:col-span-2 space-y-4">

          {/* Platform breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-700">Platform Detection</h2>
              <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <div className="space-y-3">
              {stats?.platformStats?.length ? stats.platformStats.map(p => {
                const cfg  = PLATFORM_CFG[p._id];
                const Icon = cfg?.icon || Activity;
                const max  = Math.max(...stats.platformStats.map(x => x.count), 1);
                return (
                  <div key={p._id} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-md flex items-center justify-center bg-slate-50 border border-slate-100 flex-shrink-0">
                      <Icon className="w-3.5 h-3.5" style={{ color: cfg?.color || '#64748b' }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600 font-medium capitalize">{p._id}</span>
                        <span className="text-slate-400 tabular-nums">{p.count}</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{ width:`${(p.count/max)*100}%`, backgroundColor: cfg?.color||'#94a3b8' }} />
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <p className="text-xs text-slate-400 text-center py-6">No platform data yet</p>
              )}
            </div>
          </div>

          {/* Alert severity */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-700">Alert Severity</h2>
              <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
            </div>
            {stats?.alerts?.length ? (
              <div className="flex gap-4 items-center">
                <ResponsiveContainer width={90} height={90}>
                  <PieChart>
                    <Pie data={stats.alerts} dataKey="count" cx="50%" cy="50%" innerRadius={26} outerRadius={42} paddingAngle={2}>
                      {stats.alerts.map(e => <Cell key={e._id} fill={SEV_COLOR[e._id]||'#94a3b8'} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {['critical','high','medium','low'].map(sev => {
                    const count = alertMap[sev] || 0;
                    const max   = Math.max(...Object.values(alertMap), 1);
                    return (
                      <div key={sev} className="flex items-center gap-3 text-xs">
                        <span className="w-14 text-slate-500 capitalize font-medium">{sev}</span>
                        <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full transition-all duration-500"
                            style={{ width:`${(count/max)*100}%`, backgroundColor:SEV_COLOR[sev] }} />
                        </div>
                        <span className="w-5 text-right font-mono font-semibold text-slate-700">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6">No alerts recorded</p>
            )}
          </div>

          {/* Recent alerts */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-700">Recent Alerts</h2>
              <button onClick={() => navigate('/dashboard/alerts')}
                className="text-xs text-slate-400 hover:text-slate-700 transition-colors">
                View all →
              </button>
            </div>
            <div className="divide-y divide-slate-50">
              {stats?.recentAlerts?.length ? stats.recentAlerts.map(alert => (
                <button key={alert._id}
                  onClick={() => navigate(`/dashboard/alerts/${alert._id}`)}
                  className="w-full flex items-center gap-3 py-2.5 text-left hover:bg-slate-50 rounded-lg px-1 -mx-1 transition-colors group">
                  <span className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: SEV_COLOR[alert.severity] || '#94a3b8' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-700 truncate">{alert.title}</p>
                    <p className="text-xs text-slate-400">
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                    </p>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 flex-shrink-0" />
                </button>
              )) : (
                <p className="text-xs text-slate-400 text-center py-4">No recent alerts</p>
              )}
            </div>
          </div>

        </div>

        {/* ── Right: AI Drug Activity Analysis Card ── */}
        <div className="xl:col-span-3">
          <AIDrugAnalysisCard />
        </div>

      </div>
    </div>
  );
}