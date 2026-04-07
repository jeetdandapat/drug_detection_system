// frontend/src/pages/auth/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Eye, EyeOff, Lock, User, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { login as loginApi } from '../../services/api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ loginId: '', password: '', otp: '' });
  const [showPw, setShowPw] = useState(false);
  const [requireOtp, setRequireOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await loginApi(form);
      if (res.data.requireOtp) { setRequireOtp(true); setLoading(false); return; }
      login(res.data.token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}`);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background grid */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#30363d 1px, transparent 1px), linear-gradient(90deg, #30363d 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[#3641a0] rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-red-900 rounded-full filter blur-3xl opacity-10 animate-pulse-slow" />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#1a2070] rounded-2xl mb-4 glow-blue">
            <Shield className="w-8 h-8 text-[#6875f5]" />
          </div>
          <h1 className="text-2xl font-bold font-display text-[#e6edf3]">DrugShield</h1>
          <p className="text-[#8b949e] text-sm mt-1">Drug Trafficking Detection System</p>
          <div className="flex items-center justify-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-[#8b949e]">Secure Government Portal</span>
          </div>
        </div>

        {/* Card */}
        <div className="card p-8 shadow-2xl shadow-black/50">
          <h2 className="text-lg font-semibold text-[#e6edf3] mb-6">Sign in to your account</h2>

          {error && (
            <div className="flex items-center gap-2 bg-red-900/20 border border-red-800/50 text-red-400 text-sm rounded-lg px-4 py-3 mb-5">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-[#8b949e] mb-1.5">Login ID or Email</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58]" />
                <input
                  type="text"
                  className="input-field pl-10"
                  placeholder="MH-XXXXX-ADMIN or email@police.gov.in"
                  value={form.loginId}
                  onChange={e => setForm(f => ({ ...f, loginId: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-[#8b949e] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#484f58]" />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field pl-10 pr-10"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
                <button type="button" onClick={() => setShowPw(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#484f58] hover:text-[#8b949e]">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {requireOtp && (
              <div>
                <label className="block text-sm text-[#8b949e] mb-1.5">OTP Code</label>
                <input
                  type="text"
                  className="input-field text-center tracking-widest text-lg"
                  placeholder="000000"
                  maxLength={6}
                  value={form.otp}
                  onChange={e => setForm(f => ({ ...f, otp: e.target.value }))}
                />
                <p className="text-xs text-[#8b949e] mt-1">Enter the 6-digit code from your authenticator app</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 mt-2">
              {loading ? <><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Authenticating...</> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#21262d] text-center">
            <p className="text-sm text-[#8b949e]">
              Police station not registered?{' '}
              <Link to="/register" className="text-[#6875f5] hover:text-[#818cf8] transition-colors">Register here</Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-[#484f58] mt-6">
          Authorized access only. All activities are monitored and logged.
        </p>
      </div>
    </div>
  );
}
