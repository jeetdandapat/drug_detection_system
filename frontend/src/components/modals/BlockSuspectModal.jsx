// frontend/src/components/modals/BlockSuspectModal.jsx
import { useState } from 'react';
import { Ban, AlertTriangle } from 'lucide-react';

export default function BlockSuspectModal({ isOpen, suspect, onConfirm, onCancel, loading = false }) {
  const [notes, setNotes] = useState('');

  if (!isOpen || !suspect) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="card p-6 w-full max-w-md shadow-2xl shadow-black/50">
        <div className="flex items-start gap-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-red-900/30 flex items-center justify-center flex-shrink-0">
            <Ban className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h3 className="font-semibold text-[#e6edf3]">Block Suspect</h3>
            <p className="text-sm text-[#8b949e] mt-0.5">
              You are about to block <span className="text-[#e6edf3] font-medium">@{suspect.username}</span> on {suspect.platform}.
              This action will be logged.
            </p>
          </div>
        </div>

        <div className="bg-red-900/10 border border-red-900/30 rounded-lg px-4 py-3 flex items-start gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-400">
            Blocking will flag the account and notify HQ. Provide clear reasons below.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[#8b949e] block mb-1.5">Reason / Notes</label>
            <textarea
              className="input-field h-24 resize-none"
              placeholder="Describe why this suspect is being blocked..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className="flex gap-3">
            <button onClick={onCancel} className="btn-ghost flex-1 justify-center">Cancel</button>
            <button
              onClick={() => onConfirm({ notes })}
              disabled={loading}
              className="btn-danger flex-1 justify-center"
            >
              {loading
                ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                : <Ban className="w-4 h-4" />
              }
              Confirm Block
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
