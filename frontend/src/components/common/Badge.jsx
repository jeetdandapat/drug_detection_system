// frontend/src/components/common/Badge.jsx
import clsx from 'clsx';

const SEVERITY = {
  critical: 'badge-critical',
  high:     'badge-high',
  medium:   'badge-medium',
  low:      'badge-low',
};

const STATUS_CLS = {
  new:               'bg-blue-900/30 text-blue-400 border border-blue-800/40',
  acknowledged:      'bg-purple-900/30 text-purple-400 border border-purple-800/40',
  investigating:     'bg-amber-900/30 text-amber-400 border border-amber-800/40',
  resolved:          'bg-green-900/30 text-green-400 border border-green-800/40',
  false_positive:    'bg-gray-800 text-gray-400 border border-gray-700',
  active:            'bg-blue-900/30 text-blue-400 border border-blue-800/40',
  flagged:           'bg-amber-900/30 text-amber-400 border border-amber-800/40',
  blocked:           'bg-red-900/30 text-red-400 border border-red-800/40',
  under_investigation:'bg-purple-900/30 text-purple-400 border border-purple-800/40',
  cleared:           'bg-green-900/30 text-green-400 border border-green-800/40',
  pending:           'bg-amber-900/30 text-amber-400 border border-amber-800/40',
  approved:          'bg-green-900/30 text-green-400 border border-green-800/40',
  rejected:          'bg-red-900/30 text-red-400 border border-red-800/40',
};

export function SeverityBadge({ severity }) {
  return (
    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', SEVERITY[severity] || 'badge-low')}>
      {severity}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium capitalize', STATUS_CLS[status] || 'bg-[#21262d] text-[#8b949e]')}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

export function PlatformBadge({ platform }) {
  const PLATFORM_COLORS = {
    telegram:  'text-sky-400',
    instagram: 'text-pink-400',
    facebook:  'text-blue-400',
    whatsapp:  'text-green-400',
    twitter:   'text-sky-300',
    other:     'text-[#8b949e]',
  };
  const PLATFORM_EMOJI = {
    telegram: '📨', instagram: '📸', facebook: '👤',
    whatsapp: '💬', twitter: '🐦', other: '🌐',
  };
  return (
    <span className={clsx('text-sm capitalize', PLATFORM_COLORS[platform] || PLATFORM_COLORS.other)}>
      {PLATFORM_EMOJI[platform] || '🌐'} {platform}
    </span>
  );
}
