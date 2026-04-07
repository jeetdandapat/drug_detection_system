// frontend/src/components/common/LoadingSpinner.jsx
import clsx from 'clsx';

export default function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4 border', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-2' };
  return (
    <div className={clsx('animate-spin rounded-full border-[#3641a0] border-t-transparent', sizes[size], className)} />
  );
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64 w-full">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export function SkeletonRow({ cols = 5 }) {
  return (
    <tr className="border-b border-[#21262d]">
      {[...Array(cols)].map((_, i) => (
        <td key={i} className="px-5 py-4">
          <div className="h-4 bg-[#21262d] rounded animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export function CardSkeleton({ className = '' }) {
  return <div className={clsx('card animate-pulse bg-[#161b22]', className)} />;
}
