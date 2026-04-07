// frontend/src/components/charts/RiskDonutChart.jsx
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const RISK_COLORS = { critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' };

export default function RiskDonutChart({ data = [], height = 180 }) {
  return (
    <div className="flex items-center gap-4">
      <ResponsiveContainer width={height} height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="_id"
            cx="50%"
            cy="50%"
            innerRadius={height * 0.28}
            outerRadius={height * 0.44}
            paddingAngle={2}
          >
            {data.map(entry => (
              <Cell key={entry._id} fill={RISK_COLORS[entry._id] || '#8b949e'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, color: '#e6edf3' }}
          />
        </PieChart>
      </ResponsiveContainer>

      <div className="space-y-2.5 flex-1">
        {data.map(entry => (
          <div key={entry._id} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: RISK_COLORS[entry._id] || '#8b949e' }}
              />
              <span className="text-[#8b949e] capitalize">{entry._id}</span>
            </div>
            <div className="text-right">
              <span className="font-medium text-[#e6edf3]">{entry.count}</span>
              {entry.avgScore !== undefined && (
                <span className="text-xs text-[#484f58] ml-1.5">avg {Math.round(entry.avgScore)}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
