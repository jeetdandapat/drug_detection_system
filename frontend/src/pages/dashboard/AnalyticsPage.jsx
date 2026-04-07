// frontend/src/pages/dashboard/AnalyticsPage.jsx
import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp } from 'lucide-react';
import { getOverview, getTimeline, getRiskDistribution, getStateHeatmap } from '../../services/api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import clsx from 'clsx';

const COLORS = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' };
const PLATFORM_COLORS = { telegram: '#29b6f6', instagram: '#e91e8c', facebook: '#1877f2', whatsapp: '#25d366', twitter: '#1da1f2', other: '#8b949e' };

function SectionCard({ title, children, className }) {
  return (
    <div className={clsx('card p-5', className)}>
      <h2 className="font-semibold text-[#e6edf3] mb-4">{title}</h2>
      {children}
    </div>
  );
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [riskDist, setRiskDist] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([getOverview(), getTimeline({ days }), getRiskDistribution(), getStateHeatmap()])
      .then(([ov, tl, rd, hm]) => {
        setOverview(ov.data.data);
        // Process timeline: pivot by date
        const byDate = {};
        (tl.data.data || []).forEach(d => {
          const date = d._id.date;
          if (!byDate[date]) byDate[date] = { date };
          byDate[date][d._id.severity] = d.count;
        });
        setTimeline(Object.values(byDate).sort((a, b) => a.date.localeCompare(b.date)));
        setRiskDist(rd.data.data);
        setHeatmap(hm.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [days]);

  if (loading) return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(8)].map((_, i) => <div key={i} className="card h-28 animate-pulse" />)}
    </div>
  );

  const { suspects, alerts, platformBreakdown } = overview || {};

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold font-display text-[#e6edf3] flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#6875f5]" /> Analytics
          </h1>
          <p className="text-[#8b949e] text-sm">System-wide detection statistics and trends</p>
        </div>
        <select value={days} onChange={e => setDays(+e.target.value)} className="bg-[#161b22] border border-[#30363d] rounded-lg text-sm text-[#8b949e] px-3 py-1.5 focus:outline-none focus:border-[#3641a0]">
          <option value={7}>Last 7 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Suspects', value: suspects?.total, sub: `${suspects?.active} active`, color: 'text-blue-400 bg-blue-900/20' },
          { label: 'Blocked Users', value: suspects?.blocked, sub: 'Permanently blocked', color: 'text-red-400 bg-red-900/20' },
          { label: 'Critical Suspects', value: suspects?.critical, sub: 'Score ≥ 80', color: 'text-orange-400 bg-orange-900/20' },
          { label: 'Unresolved Alerts', value: alerts?.new, sub: `${alerts?.critical} critical`, color: 'text-amber-400 bg-amber-900/20' },
        ].map(({ label, value, sub, color }) => (
          <div key={label} className="stat-card">
            <div className={clsx('w-8 h-8 rounded-lg flex items-center justify-center mb-2', color)}>
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="text-2xl font-bold font-display text-[#e6edf3]">{value ?? '—'}</div>
            <div className="text-sm text-[#8b949e]">{label}</div>
            <div className="text-xs text-[#484f58]">{sub}</div>
          </div>
        ))}
      </div>

      {/* Timeline chart */}
      <SectionCard title={`Alert Trend (Last ${days} Days)`}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={timeline}>
            <defs>
              {Object.entries(COLORS).map(([key, color]) => (
                <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <XAxis dataKey="date" tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={d => d?.slice(5)} />
            <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3' }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#8b949e' }} />
            {Object.entries(COLORS).map(([key, color]) => (
              <Area key={key} type="monotone" dataKey={key} stroke={color} fill={`url(#grad-${key})`} strokeWidth={2} dot={false} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </SectionCard>

      {/* Platform + Risk distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Suspects by Platform">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={platformBreakdown} layout="vertical">
              <XAxis type="number" tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="_id" tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3' }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} name="Suspects">
                {platformBreakdown?.map(entry => (
                  <Cell key={entry._id} fill={PLATFORM_COLORS[entry._id] || '#8b949e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </SectionCard>

        <SectionCard title="Risk Level Distribution">
          {riskDist.length > 0 ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={riskDist} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={80} innerRadius={50}>
                    {riskDist.map(entry => (
                      <Cell key={entry._id} fill={COLORS[entry._id] || '#8b949e'} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {riskDist.map(entry => (
                  <div key={entry._id} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[entry._id] }} />
                      <span className="text-[#8b949e] capitalize">{entry._id}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-medium text-[#e6edf3]">{entry.count}</span>
                      <span className="text-xs text-[#484f58] ml-1">avg {Math.round(entry.avgScore || 0)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : <p className="text-center text-[#484f58] py-8">No data available</p>}
        </SectionCard>
      </div>

      {/* State heatmap table */}
      {heatmap.length > 0 && (
        <SectionCard title="State-wise Threat Matrix">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[#8b949e] text-xs border-b border-[#21262d]">
                  <th className="text-left py-2 font-medium">State</th>
                  <th className="text-right py-2 font-medium">Stations</th>
                  <th className="text-right py-2 font-medium">Suspects</th>
                  <th className="text-right py-2 font-medium">Alerts</th>
                  <th className="text-right py-2 font-medium">Blocked</th>
                  <th className="py-2 font-medium">Threat Level</th>
                </tr>
              </thead>
              <tbody>
                {heatmap.slice(0, 10).map((row, idx) => {
                  const max = heatmap[0]?.totalAlerts || 1;
                  const threat = (row.totalAlerts / max) * 100;
                  return (
                    <tr key={row._id} className="border-b border-[#21262d]/50 hover:bg-[#21262d]/30">
                      <td className="py-2.5 font-medium text-[#e6edf3]">{row._id}</td>
                      <td className="py-2.5 text-right text-[#8b949e]">{row.totalStations}</td>
                      <td className="py-2.5 text-right text-[#8b949e]">{row.totalSuspects}</td>
                      <td className="py-2.5 text-right font-medium" style={{ color: threat > 70 ? '#ef4444' : threat > 40 ? '#f97316' : '#8b949e' }}>{row.totalAlerts}</td>
                      <td className="py-2.5 text-right text-[#8b949e]">{row.blockedUsers}</td>
                      <td className="py-2.5 pl-4">
                        <div className="risk-bar w-24">
                          <div className="risk-bar-fill" style={{ width: `${threat}%`, backgroundColor: threat > 70 ? '#ef4444' : threat > 40 ? '#f97316' : '#22c55e' }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
}
