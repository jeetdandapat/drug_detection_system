// frontend/src/components/charts/StateBarChart.jsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';

export default function StateBarChart({ data = [], height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data.slice(0, 10)} margin={{ left: -20, right: 10 }}>
        <XAxis
          dataKey="_id"
          tick={{ fill: '#8b949e', fontSize: 11 }}
          axisLine={false} tickLine={false}
        />
        <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3' }}
          cursor={{ fill: '#21262d' }}
        />
        <Bar dataKey="totalAlerts" radius={[4, 4, 0, 0]} name="Alerts">
          {data.slice(0, 10).map((entry, i) => (
            <Cell
              key={entry._id}
              fill={i === 0 ? '#ef4444' : i === 1 ? '#f97316' : i === 2 ? '#eab308' : '#3641a0'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
