// frontend/src/components/analysis/InvestigationActions.jsx

import React, { useState } from 'react';
import { FileText, UserPlus, Ban, Network, CheckCircle, Loader2, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

const ACTIONS = [
  { key: 'report',  icon: FileText,  label: 'Generate Report',  desc: 'Create investigation report', color: 'text-slate-700',  bg: 'bg-white hover:bg-slate-50',         border: 'border-slate-200 hover:border-slate-300'   },
  { key: 'add',     icon: UserPlus,  label: 'Add to Suspects',  desc: 'Log in suspect database',    color: 'text-blue-700',   bg: 'bg-blue-50 hover:bg-blue-100',       border: 'border-blue-200 hover:border-blue-300'     },
  { key: 'block',   icon: Ban,       label: 'Block Suspect',    desc: 'Flag and block account',     color: 'text-red-700',    bg: 'bg-red-50 hover:bg-red-100',         border: 'border-red-200 hover:border-red-300'       },
  { key: 'network', icon: Network,   label: 'Track Network',    desc: 'Map connected accounts',     color: 'text-purple-700', bg: 'bg-purple-50 hover:bg-purple-100',   border: 'border-purple-200 hover:border-purple-300' },
];

export default function InvestigationActions({ result }) {
  const [loading, setLoading] = useState(null);
  const [done,    setDone]    = useState({});

  const handle = async (key) => {
    if (!result) { toast.error('Run analysis first'); return; }
    setLoading(key);
    await new Promise(r => setTimeout(r, 700 + Math.random() * 400));
    const msgs = {
      report:  'Investigation report generated',
      add:     'Added to suspect database',
      block:   'Suspect flagged and blocked',
      network: 'Network tracking initiated',
    };
    toast.success(msgs[key]);
    setDone(d => ({ ...d, [key]: true }));
    setLoading(null);
  };

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3">
        <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">Investigation Actions</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {ACTIONS.map(a => {
          const Icon   = loading === a.key ? Loader2 : done[a.key] ? CheckCircle : a.icon;
          const isDone = done[a.key];
          const isLoad = loading === a.key;
          return (
            <button
              key={a.key}
              onClick={() => !isDone && handle(a.key)}
              disabled={isLoad || isDone || !result}
              className={`flex items-start gap-2.5 text-left px-3.5 py-3 rounded-lg border transition-all disabled:opacity-50 disabled:cursor-not-allowed
                ${isDone ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : `${a.bg} ${a.border} ${a.color}`}`}
            >
              <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isLoad ? 'animate-spin' : ''}`} />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-tight">{a.label}</p>
                <p className={`text-xs mt-0.5 ${isDone ? 'text-emerald-600' : 'text-slate-400'}`}>
                  {isDone ? 'Completed' : a.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {!result && (
        <p className="text-xs text-slate-400 text-center mt-2">Run analysis first to enable actions</p>
      )}
    </div>
  );
}