// frontend/src/components/common/StatCard.jsx
import clsx from 'clsx';

const COLOR_MAP = {
  blue:   { icon: 'text-blue-400 bg-blue-900/20',   border: '' },
  red:    { icon: 'text-red-400 bg-red-900/20',     border: 'border-red-900/30' },
  green:  { icon: 'text-green-400 bg-green-900/20', border: '' },
  amber:  { icon: 'text-amber-400 bg-amber-900/20', border: '' },
  purple: { icon: 'text-purple-400 bg-purple-900/20', border: '' },
};

export default function StatCard({ icon: Icon, label, value, sub, color = 'blue', pulse = false, onClick }) {
  const c = COLOR_MAP[color] || COLOR_MAP.blue;
  return (
    <div
      onClick={onClick}
      className={clsx(
        'stat-card transition-all duration-200',
        pulse && 'alert-pulse border-red-800/50',
        c.border,
        onClick && 'cursor-pointer hover:border-[#484f58]'
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center', c.icon)}>
          <Icon className="w-5 h-5" />
        </div>
        {pulse && <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />}
      </div>
      <div className="text-2xl font-bold font-display text-[#e6edf3]">
        {value !== undefined && value !== null ? value.toLocaleString() : '—'}
      </div>
      <div className="text-sm text-[#8b949e] mt-0.5">{label}</div>
      {sub && <div className="text-xs text-[#484f58] mt-1">{sub}</div>}
    </div>
  );
}
