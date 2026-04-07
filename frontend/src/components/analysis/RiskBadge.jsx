// frontend/src/components/analysis/RiskBadge.jsx

import React from 'react';

const LEVELS = {
  critical:   { label: 'CRITICAL',   bg: 'bg-red-100',     text: 'text-red-800',     border: 'border-red-300',     dot: 'bg-red-600',    pulse: true  },
  high:       { label: 'HIGH RISK',  bg: 'bg-red-50',      text: 'text-red-700',     border: 'border-red-200',     dot: 'bg-red-500',    pulse: false },
  suspicious: { label: 'SUSPICIOUS', bg: 'bg-amber-50',    text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-500',  pulse: false },
  safe:       { label: 'SAFE',       bg: 'bg-emerald-50',  text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500',pulse: false },
};

export function getRiskLevel(score) {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 35) return 'suspicious';
  return 'safe';
}

export default function RiskBadge({ score, size = 'md' }) {
  const level = getRiskLevel(score);
  const cfg   = LEVELS[level];
  const sizes = {
    sm: 'text-xs px-2   py-0.5 gap-1.5',
    md: 'text-sm px-3   py-1   gap-2',
    lg: 'text-base px-4 py-1.5 gap-2',
  };
  return (
    <span className={`inline-flex items-center font-semibold tracking-wide rounded border ${cfg.bg} ${cfg.text} ${cfg.border} ${sizes[size]}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot} ${cfg.pulse ? 'animate-pulse' : ''}`} />
      {cfg.label}
    </span>
  );
}

export function RiskBar({ score }) {
  const level  = getRiskLevel(score);
  const colors = {
    critical:   'bg-red-600',
    high:       'bg-red-500',
    suspicious: 'bg-amber-400',
    safe:       'bg-emerald-500',
  };
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>Risk Score</span>
        <span className="font-mono font-bold text-slate-800">{score} / 100</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${colors[level]}`}
          style={{ width: `${score}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-400">
        <span>Safe</span>
        <span>Suspicious</span>
        <span>High Risk</span>
      </div>
    </div>
  );
}