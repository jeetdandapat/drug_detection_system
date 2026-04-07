// frontend/src/components/charts/AlertTrendChart.jsx
import { AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, defs, linearGradient, stop } from 'recharts';

const COLORS = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' };

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3 text-sm shadow-xl">
      <p className="text-[#8b949e] mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-[#e6edf3] capitalize">{p.dataKey}: {p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AlertTrendChart({ data = [], height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ left: -20, right: 10 }}>
        <defs>
          {Object.entries(COLORS).map(([key, color]) => (
            <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={color} stopOpacity={0.25} />
              <stop offset="95%" stopColor={color} stopOpacity={0}    />
            </linearGradient>
          ))}
        </defs>
        <XAxis
          dataKey="date"
          tick={{ fill: '#8b949e', fontSize: 10 }}
          axisLine={false} tickLine={false}
          tickFormatter={d => d?.slice(5)}
        />
        <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#8b949e', paddingTop: 8 }} />
        {Object.entries(COLORS).map(([key, color]) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stroke={color}
            fill={`url(#grad-${key})`}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color }}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
