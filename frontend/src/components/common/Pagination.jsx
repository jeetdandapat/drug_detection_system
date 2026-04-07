// frontend/src/components/common/Pagination.jsx
import clsx from 'clsx';

export default function Pagination({ page, total, limit = 20, onPageChange }) {
  const totalPages = Math.ceil(total / limit);
  if (totalPages <= 1) return null;

  const start = (page - 1) * limit + 1;
  const end   = Math.min(page * limit, total);

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-[#21262d] text-sm text-[#8b949e]">
      <span>Showing {start}–{end} of {total.toLocaleString()}</span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="btn-ghost py-1 px-3 text-sm disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ← Prev
        </button>
        <span className="px-3 py-1 text-[#e6edf3] text-sm">
          {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="btn-ghost py-1 px-3 text-sm disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
