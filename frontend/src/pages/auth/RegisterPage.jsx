// frontend/src/pages/auth/RegisterPage.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, ChevronDown, CheckCircle, AlertTriangle } from 'lucide-react';
import { getPublicStates, registerStation } from '../../services/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [stations, setStations] = useState([]);
  const [form, setForm] = useState({ stationId: '', officerName: '', designation: '', officialEmail: '', phone: '', additionalNotes: '' });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getPublicStates().then(res => setStates(res.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedState) {
      const s = states.find(s => s.state === selectedState);
      setStations(s?.stations.filter(st => !st.isRegistered) || []);
      setForm(f => ({ ...f, stationId: '' }));
    }
  }, [selectedState, states]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.stationId) { setError('Please select a police station.'); return; }
    setLoading(true); setError('');
    try {
      await registerStation(form);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  if (submitted) return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4">
      <div className="card p-10 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-400" />
        </div>
        <h2 className="text-xl font-bold text-[#e6edf3] mb-2">Registration Submitted</h2>
        <p className="text-[#8b949e] mb-6">Your registration request has been submitted to Headquarters. HQ will verify your station by contacting the official phone number. Login credentials will be sent to your official email upon approval.</p>
        <Link to="/login" className="btn-primary justify-center">Back to Login</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0d1117] py-12 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#1a2070] rounded-xl mb-3">
            <Shield className="w-7 h-7 text-[#6875f5]" />
          </div>
          <h1 className="text-2xl font-bold font-display text-[#e6edf3]">Police Station Registration</h1>
          <p className="text-[#8b949e] text-sm mt-1">Submit your station registration request to Headquarters</p>
        </div>

        <div className="card p-8">
          {error && (
            <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/50 text-red-400 text-sm rounded-lg px-4 py-3 mb-5">
              <AlertTriangle className="w-4 h-4" /><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#8b949e] mb-1.5">State *</label>
                <div className="relative">
                  <select className="input-field appearance-none pr-8" value={selectedState} onChange={e => setSelectedState(e.target.value)} required>
                    <option value="">Select State</option>
                    {states.map(s => <option key={s.state} value={s.state}>{s.state}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58] pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-[#8b949e] mb-1.5">Police Station *</label>
                <div className="relative">
                  <select className="input-field appearance-none pr-8" value={form.stationId} onChange={e => setForm(f => ({ ...f, stationId: e.target.value }))} required disabled={!selectedState}>
                    <option value="">Select Station</option>
                    {stations.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58] pointer-events-none" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-[#8b949e] mb-1.5">Submitting Officer Name *</label>
              <input type="text" className="input-field" placeholder="Full name" value={form.officerName} onChange={e => setForm(f => ({ ...f, officerName: e.target.value }))} required />
            </div>

            <div>
              <label className="block text-sm text-[#8b949e] mb-1.5">Designation *</label>
              <input type="text" className="input-field" placeholder="e.g. Station House Officer, Inspector" value={form.designation} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))} required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-[#8b949e] mb-1.5">Official Email *</label>
                <input type="email" className="input-field" placeholder="officer@police.gov.in" value={form.officialEmail} onChange={e => setForm(f => ({ ...f, officialEmail: e.target.value }))} required />
              </div>
              <div>
                <label className="block text-sm text-[#8b949e] mb-1.5">Phone *</label>
                <input type="tel" className="input-field" placeholder="Official phone number" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required />
              </div>
            </div>

            <div>
              <label className="block text-sm text-[#8b949e] mb-1.5">Additional Notes</label>
              <textarea className="input-field h-20 resize-none" placeholder="Any additional information for HQ..." value={form.additionalNotes} onChange={e => setForm(f => ({ ...f, additionalNotes: e.target.value }))} />
            </div>

            <div className="bg-[#0d1117] border border-[#21262d] rounded-lg p-4 text-xs text-[#8b949e]">
              <strong className="text-[#e6edf3]">Verification Process:</strong> HQ will contact your station at the registered phone number to verify. Credentials will be sent to the official email after approval.
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
              {loading ? <><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Submitting...</> : 'Submit Registration Request'}
            </button>
          </form>

          <p className="text-center text-sm text-[#8b949e] mt-5">
            Already registered? <Link to="/login" className="text-[#6875f5] hover:text-[#818cf8]">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
