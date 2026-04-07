// frontend/src/components/modals/GenerateReportModal.jsx
import { useState } from 'react';
import { FileText } from 'lucide-react';
import { generateReport } from '../../services/api';
import toast from 'react-hot-toast';

// Make sure to add generateReport to api.js:
// export const generateReport = (data) => API.post('/reports/generate', data);

export default function GenerateReportModal({ isOpen, onClose, suspectIds = [] }) {
  const [form, setForm] = useState({
    type: suspectIds.length ? 'suspect_profile' : 'station_summary',
    startDate: '',
    endDate: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      await generateReport({ ...form, suspectIds });
      toast.success('Report generated successfully');
      onClose();
    } catch {
      toast.error('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="card p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-[#3641a0]/30 rounded-lg flex items-center justify-center">
            <FileText className="w-5 h-5 text-[#6875f5]" />
          </div>
          <div>
            <h3 className="font-semibold text-[#e6edf3]">Generate Report</h3>
            <p className="text-xs text-[#8b949e]">Create an investigation report</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[#8b949e] block mb-1.5">Report Type</label>
            <select className="input-field" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              <option value="suspect_profile">Suspect Profile Report</option>
              <option value="station_summary">Station Summary Report</option>
              <option value="alert_report">Alert Report</option>
              <option value="network_analysis">Network Analysis Report</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-[#8b949e] block mb-1.5">From Date</label>
              <input
                type="date"
                className="input-field text-sm"
                value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
              />
            </div>
            <div>
              <label className="text-sm text-[#8b949e] block mb-1.5">To Date</label>
              <input
                type="date"
                className="input-field text-sm"
                value={form.endDate}
                onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <label className="text-sm text-[#8b949e] block mb-1.5">Notes</label>
            <textarea
              className="input-field h-20 resize-none text-sm"
              placeholder="Additional context for this report..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="btn-ghost flex-1 justify-center">Cancel</button>
            <button onClick={handleGenerate} disabled={loading} className="btn-primary flex-1 justify-center">
              {loading
                ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                : <FileText className="w-4 h-4" />
              }
              Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
