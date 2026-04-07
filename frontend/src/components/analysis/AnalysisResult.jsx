// frontend/src/components/analysis/AnalysisResult.jsx

import React from 'react';
import { AlertTriangle, CheckCircle, Hash, Globe, Cpu, ChevronRight, Clock } from 'lucide-react';
import RiskBadge, { RiskBar, getRiskLevel } from './RiskBadge';

const PLATFORM_LABELS = {
  auto: 'Auto Detected', whatsapp: 'WhatsApp', telegram: 'Telegram',
  instagram: 'Instagram', facebook: 'Facebook', twitter: 'Twitter / X',
  sms: 'SMS', dark_web: 'Dark Web', unknown: 'Unknown',
};

const VERDICT_CFG = {
  safe:       { icon: CheckCircle,   color: 'text-emerald-600', bg: 'bg-emerald-50',  border: 'border-emerald-200', text: 'No Significant Threat Detected',           action: 'No immediate action required. Continue routine monitoring.'              },
  suspicious: { icon: AlertTriangle, color: 'text-amber-600',   bg: 'bg-amber-50',    border: 'border-amber-200',   text: 'Suspicious Activity — Monitor Closely',    action: 'Flag account for monitoring. Document for further review.'                },
  high:       { icon: AlertTriangle, color: 'text-red-600',     bg: 'bg-red-50',      border: 'border-red-200',     text: 'High Risk Drug Activity Detected',         action: 'Flag for investigation. Coordinate with narcotics unit.'                  },
  critical:   { icon: AlertTriangle, color: 'text-red-700',     bg: 'bg-red-100',     border: 'border-red-300',     text: 'CRITICAL — Immediate Action Required',     action: 'Escalate immediately to senior officer. Consider arrest warrant.'         },
};

function Row({ icon: Icon, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <Icon className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-widest">{title}</span>
      </div>
      {children}
    </div>
  );
}

export default function AnalysisResult({ result, analyzedAt }) {
  if (!result) return null;

  const level = getRiskLevel(result.riskScore);
  const cfg   = VERDICT_CFG[level];
  const Icon  = cfg.icon;
  const plat  = PLATFORM_LABELS[result.platform] || result.platform || 'Unknown';

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-white animate-[fadeIn_0.2s_ease-out]">

      {/* Header */}
      <div className={`px-5 py-3 flex items-center justify-between ${cfg.bg} border-b ${cfg.border}`}>
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${cfg.color} flex-shrink-0`} />
          <span className={`text-sm font-bold ${cfg.color}`}>{cfg.text}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <RiskBadge score={result.riskScore} size="sm" />
          {analyzedAt && (
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(analyzedAt).toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-4">

        {/* Risk bar */}
        <RiskBar score={result.riskScore} />

        {/* Platform + confidence */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 border border-slate-100 rounded-lg px-3.5 py-3">
            <p className="text-xs text-slate-400 font-medium mb-0.5">Platform Detected</p>
            <p className="text-sm font-semibold text-slate-700">{plat}</p>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-lg px-3.5 py-3">
            <p className="text-xs text-slate-400 font-medium mb-0.5">AI Confidence</p>
            <p className="text-sm font-semibold text-slate-700">
              {result.confidence ? `${Math.round(result.confidence * 100)}%` : 'N/A'}
            </p>
          </div>
        </div>

        {/* Keywords */}
        {result.keywords?.length > 0 && (
          <Row icon={Hash} title="Suspicious Keywords">
            <div className="flex flex-wrap gap-1.5">
              {result.keywords.map(kw => (
                <span key={kw} className="inline-flex items-center gap-1 text-xs font-mono font-medium px-2 py-1 rounded bg-red-50 text-red-700 border border-red-100">
                  <span className="w-1 h-1 rounded-full bg-red-400" />{kw}
                </span>
              ))}
            </div>
          </Row>
        )}

        {/* Patterns */}
        {result.suspiciousPatterns?.length > 0 && (
          <Row icon={AlertTriangle} title="Suspicious Patterns Matched">
            <div className="space-y-1">
              {result.suspiciousPatterns.map((p, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-mono text-amber-700 bg-amber-50 border border-amber-100 rounded px-2.5 py-1.5">
                  <ChevronRight className="w-3 h-3 flex-shrink-0" />{p}
                </div>
              ))}
            </div>
          </Row>
        )}

        {/* Drug emojis */}
        {result.drugEmojis?.length > 0 && (
          <Row icon={Globe} title="Drug-Coded Emojis Detected">
            <div className="flex flex-wrap gap-2">
              {result.drugEmojis.map((e, i) => (
                <span key={i} className="text-xs bg-orange-50 border border-orange-100 text-orange-700 px-2.5 py-1 rounded font-medium">{e}</span>
              ))}
            </div>
          </Row>
        )}

        {/* Encoded */}
        {result.isEncoded && (
          <Row icon={Cpu} title="Coded Language Detected">
            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5">
              {result.decodedContent || 'Message appears to use coded or obfuscated language patterns.'}
            </div>
          </Row>
        )}

        {/* Verdict box */}
        <div className={`rounded-lg border ${cfg.border} ${cfg.bg} px-4 py-3.5`}>
          <p className={`text-xs font-bold uppercase tracking-widest mb-1 ${cfg.color}`}>AI Verdict</p>
          <p className={`text-sm font-semibold ${cfg.color}`}>{cfg.text}</p>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            <span className="font-semibold text-slate-700">Suggested Action: </span>
            {cfg.action}
          </p>
        </div>

      </div>
    </div>
  );
}