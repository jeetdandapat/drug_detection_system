// frontend/src/components/modals/ResolveAlertModal.jsx
import { useState } from 'react';
import { CheckCircle } from 'lucide-react';

export default function ResolveAlertModal({ isOpen, onConfirm, onCancel, loading = false }) {
  const [form, setForm] = useState({ notes: '', outcome: 'resolved' });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="card p-6 w-full max-w-md shadow-2xl shadow-black/50">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-green-900/30 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h3 className="font-semibold text-[#e6edf3]">Resolve Alert</h3>
            <p className="text-xs text-[#8b949e]">Mark this alert as resolved or false positive</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[#8b949e] block mb-1.5">Outcome *</label>
            <select
              className="input-field"
              value={form.outcome}
              onChange={e => setForm(f => ({ ...f, outcome: e.target.value }))}
            >
              <option value="resolved">Resolved — Action Taken</option>
              <option value="false_positive">False Positive — No Action Needed</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-[#8b949e] block mb-1.5">Resolution Notes</label>
            <textarea
              className="input-field h-24 resize-none"
              placeholder="Describe the action taken or reason for false positive..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={onCancel} className="btn-ghost flex-1 justify-center">
              Cancel
            </button>
            <button
              onClick={() => onConfirm(form)}
              disabled={loading}
              className="btn-primary flex-1 justify-center"
            >
              {loading
                ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                : <CheckCircle className="w-4 h-4" />
              }
              Confirm Resolution
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
