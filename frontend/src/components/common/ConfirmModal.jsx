// frontend/src/components/common/ConfirmModal.jsx
import { AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ isOpen, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel, loading = false }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="card p-6 w-full max-w-sm shadow-2xl shadow-black/50">
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${danger ? 'bg-red-900/30' : 'bg-amber-900/30'}`}>
            <AlertTriangle className={`w-5 h-5 ${danger ? 'text-red-400' : 'text-amber-400'}`} />
          </div>
          <div>
            <h3 className="font-semibold text-[#e6edf3]">{title}</h3>
            <p className="text-sm text-[#8b949e] mt-1">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 mt-2">
          <button onClick={onCancel} className="btn-ghost flex-1 justify-center">Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 justify-center flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all disabled:opacity-50 ${danger ? 'bg-red-700 hover:bg-red-600 text-white' : 'btn-primary'}`}
          >
            {loading ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
