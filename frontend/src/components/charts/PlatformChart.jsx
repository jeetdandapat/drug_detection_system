// frontend/src/components/charts/PlatformChart.jsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';

const PLATFORM_COLORS = {
  telegram:  '#29b6f6',
  instagram: '#e91e8c',
  facebook:  '#1877f2',
  whatsapp:  '#25d366',
  twitter:   '#1da1f2',
  other:     '#8b949e',
};

export default function PlatformChart({ data = [], height = 200 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
        <XAxis
          type="number"
          tick={{ fill: '#8b949e', fontSize: 10 }}
          axisLine={false} tickLine={false}
        />
        <YAxis
          type="category" dataKey="_id"
          tick={{ fill: '#8b949e', fontSize: 11 }}
          axisLine={false} tickLine={false}
          width={70}
        />
        <Tooltip
          contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3' }}
          cursor={{ fill: '#21262d' }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} name="Suspects">
          {data.map(entry => (
            <Cell key={entry._id} fill={PLATFORM_COLORS[entry._id] || PLATFORM_COLORS.other} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
