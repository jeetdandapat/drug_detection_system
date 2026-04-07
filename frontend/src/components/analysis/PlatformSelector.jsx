// frontend/src/components/analysis/PlatformSelector.jsx

import React from 'react';
import { ChevronDown } from 'lucide-react';

export const PLATFORMS = [
  { value: 'auto',      label: 'Auto Detect', icon: '🔍' },
  { value: 'whatsapp',  label: 'WhatsApp',    icon: '💬' },
  { value: 'telegram',  label: 'Telegram',    icon: '📨' },
  { value: 'instagram', label: 'Instagram',   icon: '📸' },
  { value: 'facebook',  label: 'Facebook',    icon: '👤' },
  { value: 'twitter',   label: 'Twitter / X', icon: '🐦' },
  { value: 'sms',       label: 'SMS',         icon: '📱' },
  { value: 'dark_web',  label: 'Dark Web',    icon: '🕸️' },
  { value: 'unknown',   label: 'Unknown',     icon: '❓' },
];

export default function PlatformSelector({ value, onChange, disabled }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
        Platform
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={disabled}
          className="w-full appearance-none bg-white border border-slate-200 rounded-lg px-3 py-2.5 pr-9 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:bg-slate-50 disabled:text-slate-400 transition-colors cursor-pointer"
        >
          {PLATFORMS.map(p => (
            <option key={p.value} value={p.value}>
              {p.icon}  {p.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
}