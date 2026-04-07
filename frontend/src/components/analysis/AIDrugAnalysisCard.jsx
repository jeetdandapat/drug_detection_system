// frontend/src/components/analysis/AIDrugAnalysisCard.jsx

import React, { useState, useCallback } from 'react';
import { Cpu, ChevronRight, RotateCcw, Shield } from 'lucide-react';
import AnalysisInput       from './AnalysisInput';
import PlatformSelector    from './PlatformSelector';
import AnalysisResult      from './AnalysisResult';
import InvestigationActions from './InvestigationActions';
import { analyzeText }     from '../../services/api';
import toast               from 'react-hot-toast';

// Drug keywords for offline fallback
const DRUG_TERMS = [
  'weed','kush','smack','horse','snow','blow','charlie','molly','ecstasy','crystal',
  'ice','meth','crack','pack','plug','score','drop','delivery','pickup','cash only',
  'dm me','hmu','hmu','percs','blues','xans','bars','lean','syrup','ganja','charas',
  'माल','सप्लाई','गांजा','चरस','अफीम','स्मैक','नशा',
  'fire','loud','8 ball','eight ball','quarter','half oz','brick','key','g',
];

const DRUG_EMOJIS = { '🌿':'cannabis','🍃':'cannabis','❄️':'cocaine/meth','💊':'pills','🔮':'mdma','💉':'injection','🧪':'chemicals','🔥':'quality indicator' };

function localAnalyze(text, platform) {
  const lower = text.toLowerCase();
  const found = DRUG_TERMS.filter(t => lower.includes(t.toLowerCase()));
  const emojis = Object.keys(DRUG_EMOJIS).filter(e => text.includes(e)).map(e => `${e} (${DRUG_EMOJIS[e]})`);
  const patterns = [];
  if (/\+\d{10,13}/.test(text))           patterns.push(text.match(/\+\d{10,13}/)[0] + ' (phone number)');
  if (/\$\d+/.test(text))                 patterns.push(text.match(/\$\d+/)[0] + ' (pricing mentioned)');
  if (/\d+\s*g(ram)?s?/i.test(text))      patterns.push(text.match(/\d+\s*g(ram)?s?/i)[0] + ' (weight mentioned)');
  if (/dm\s*me|hit\s*me\s*up/i.test(text))patterns.push('DM / contact request');
  if (/cash\s*only/i.test(text))          patterns.push('Cash only (transaction indicator)');
  if (/no\s*face|no\s*front/i.test(text)) patterns.push('Anonymous transaction pattern');

  let score = Math.min(40, found.length * 10) + Math.min(30, patterns.length * 12) + Math.min(15, emojis.length * 5);
  if (found.length > 2) score += 15;

  const detectedPlatform =
    platform !== 'auto' ? platform :
    /^\+91\d{10}$/.test(text.trim()) ? 'whatsapp' :
    /^@\w+/.test(text.trim())        ? 'telegram' :
    text.length > 50                 ? 'telegram'  : 'unknown';

  const mult = { telegram:1.3, whatsapp:1.2, instagram:1.1, dark_web:1.5 }[detectedPlatform] || 1.0;
  score = Math.min(100, Math.round(score * mult));

  return {
    riskScore: score,
    isDrugRelated: score > 25,
    keywords: found,
    suspiciousPatterns: patterns,
    drugEmojis: emojis,
    platform: detectedPlatform,
    confidence: Math.min(0.92, 0.45 + score / 100 * 0.5),
    isEncoded: /\b[0-9]{1,3}[a-z]+[0-9]+\b/i.test(text),
    decodedContent: null,
    model: 'fallback-keyword',
  };
}

function LoadingOverlay() {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4">
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-2 border-slate-200" />
        <div className="absolute inset-0 rounded-full border-2 border-t-slate-700 animate-spin" />
        <div className="absolute inset-2 rounded-full border-2 border-slate-100" />
        <div className="absolute inset-2 rounded-full border-2 border-t-red-500 animate-spin [animation-duration:1.6s] [animation-direction:reverse]" />
        <Cpu className="absolute inset-0 m-auto w-4 h-4 text-slate-500" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-700">Analyzing Suspicious Activity</p>
        <p className="text-xs text-slate-400 mt-0.5">AI NLP engine processing input…</p>
      </div>
      <div className="w-48 h-1 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-full w-1/3 bg-slate-700 rounded-full animate-[scan_1.2s_ease-in-out_infinite]" style={{ animation: 'scan 1.2s ease-in-out infinite' }} />
      </div>
    </div>
  );
}

export default function AIDrugAnalysisCard() {
  const [input,      setInput]      = useState('');
  const [platform,   setPlatform]   = useState('auto');
  const [loading,    setLoading]    = useState(false);
  const [result,     setResult]     = useState(null);
  const [analyzedAt, setAnalyzedAt] = useState(null);
  const [history,    setHistory]    = useState([]);

  const handleAnalyze = useCallback(async () => {
    if (!input.trim()) { toast.error('Please enter a value to analyze'); return; }
    setLoading(true);
    setResult(null);
    try {
      const res  = await analyzeText({ text: input.trim(), platform });
      const data = res.data?.data || res.data;
      setResult(data);
      setAnalyzedAt(new Date());
      setHistory(h => [{ input: input.trim(), platform, riskScore: data.riskScore, ts: new Date() }, ...h.slice(0, 4)]);
    } catch {
      // AI engine offline — use local fallback
      const data = localAnalyze(input.trim(), platform);
      setResult(data);
      setAnalyzedAt(new Date());
      setHistory(h => [{ input: input.trim(), platform, riskScore: data.riskScore, ts: new Date() }, ...h.slice(0, 4)]);
      toast('AI engine offline — using built-in keyword detection', { icon: '⚠️' });
    } finally {
      setLoading(false);
    }
  }, [input, platform]);

  const handleReset = () => { setInput(''); setPlatform('auto'); setResult(null); setAnalyzedAt(null); };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-slate-800 rounded-lg flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-800 tracking-tight">AI Drug Activity Analysis</h2>
            <p className="text-xs text-slate-400">NLP-powered intelligence tool</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            AI Engine Live
          </span>
          {(result || input) && (
            <button onClick={handleReset} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors" title="Reset">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">

        {/* Input + platform + button */}
        <div className="space-y-3">
          <AnalysisInput
            value={input}
            onChange={setInput}
            onClear={() => setInput('')}
            disabled={loading}
          />
          <div className="flex gap-3">
            <div className="flex-1">
              <PlatformSelector value={platform} onChange={setPlatform} disabled={loading} />
            </div>
            <div className="flex flex-col justify-end">
              <button
                onClick={handleAnalyze}
                onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                disabled={loading || !input.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white text-sm font-semibold rounded-lg transition-all disabled:cursor-not-allowed shadow-sm whitespace-nowrap"
              >
                {loading ? (
                  <><span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />Analyzing…</>
                ) : (
                  <><Cpu className="w-3.5 h-3.5" />Analyze<ChevronRight className="w-3.5 h-3.5" /></>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && <LoadingOverlay />}

        {/* Result */}
        {!loading && result && <AnalysisResult result={result} analyzedAt={analyzedAt} />}

        {/* Actions */}
        {!loading && (
          <div className="pt-2 border-t border-slate-100">
            <InvestigationActions result={result} />
          </div>
        )}

        {/* History */}
        {history.length > 0 && !loading && (
          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Recent Analyses</p>
            <div className="space-y-1">
              {history.map((h, i) => (
                <button key={i} onClick={() => { setInput(h.input); setPlatform(h.platform); setResult(null); }}
                  className="w-full flex items-center justify-between text-left px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-colors group">
                  <span className="text-xs font-mono text-slate-600 truncate max-w-[240px]">{h.input}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-mono font-bold ${h.riskScore >= 60 ? 'text-red-600' : h.riskScore >= 35 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {h.riskScore}
                    </span>
                    <ChevronRight className="w-3 h-3 text-slate-300 group-hover:text-slate-500" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}