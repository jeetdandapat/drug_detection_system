// frontend/src/components/analysis/AnalysisInput.jsx

import React, { useRef } from 'react';
import { Search, X } from 'lucide-react';

const EXAMPLES = [
  '+919876543210',
  '@dealer_123',
  'weed delivery tonight cash only',
  'fresh pack molly dm me',
  'माल मिलेगा संपर्क करो',
];

export default function AnalysisInput({ value, onChange, onClear, disabled }) {
  const ref = useRef(null);

  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1.5">
        Input for Analysis
      </label>

      {/* Input box */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Enter phone number, username, handle, or suspicious message…"
          className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-9 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-slate-300 disabled:bg-slate-50 disabled:text-slate-400 transition-colors font-mono"
        />
        {value && (
          <button
            onClick={onClear}
            disabled={disabled}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick example buttons */}
      <div className="mt-2 flex items-center gap-1.5 flex-wrap">
        <span className="text-xs text-slate-400 font-medium">Examples:</span>
        {EXAMPLES.map(ex => (
          <button
            key={ex}
            onClick={() => { onChange(ex); ref.current?.focus(); }}
            disabled={disabled}
            className="text-xs text-slate-500 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded px-2 py-0.5 font-mono transition-colors disabled:opacity-40"
          >
            {ex.length > 24 ? ex.slice(0, 24) + '…' : ex}
          </button>
        ))}
      </div>
    </div>
  );
}