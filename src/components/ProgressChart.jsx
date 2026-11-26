import React from 'react';
import { DOMAINS, DOMAIN_ORDER } from '../data/assessmentData.js';

export const runIndicators = (run) => {
  const rep = run.aiReport || run.localReport;
  const out = {};
  DOMAIN_ORDER.forEach((d) => { out[d] = rep?.domainSummaries?.[d]?.indicator ?? run.scores?.domains?.[d] ?? null; });
  return out;
};

// Zero-dependency SVG grouped bar chart: all 4 domains across assessment runs.
export default function ProgressChart({ runs }) {
  const done = runs.filter((r) => r.status === 'completed');
  if (!done.length) return <p className="text-navy-600">הגרף יופיע לאחר השלמת המבדק הראשון.</p>;
  const W = Math.max(320, done.length * 110); const H = 210; const top = 18; const bottom = 34; const ch = H - top - bottom;
  const gw = (W - 20) / done.length; const bw = Math.min(20, (gw - 14) / 4);
  return (
    <div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ minWidth: W > 360 ? W : undefined }} dir="ltr" role="img" aria-label="גרף התקדמות בארבעת התחומים">
          {[0, 50, 100].map((v) => { const y = top + ch - (v / 100) * ch; return <g key={v}><line x1="20" x2={W} y1={y} y2={y} stroke="#e2e8f0" strokeDasharray={v === 0 ? '' : '4 4'} /><text x="2" y={y + 4} fontSize="10" fill="#64748b">{v}</text></g>; })}
          {done.map((r, gi) => {
            const ind = runIndicators(r);
            const x0 = 24 + gi * gw + (gw - bw * 4 - 9) / 2;
            return (
              <g key={r.id}>
                {DOMAIN_ORDER.map((d, di) => {
                  const v = ind[d]; if (v == null) return null;
                  const h = (v / 100) * ch; const x = x0 + di * (bw + 3);
                  return (<g key={d}><rect x={x} y={top + ch - h} width={bw} height={h} rx="3" fill={DOMAINS[d].color} /><text x={x + bw / 2} y={top + ch - h - 3} fontSize="9" textAnchor="middle" fill="#334155">{v}</text></g>);
                })}
                <text x={24 + gi * gw + gw / 2} y={H - 14} fontSize="11" textAnchor="middle" fill="#334155">{`מבדק ${r.runNumber}`}</text>
                <text x={24 + gi * gw + gw / 2} y={H - 2} fontSize="9" textAnchor="middle" fill="#64748b">{new Date(r.completedAt).toLocaleDateString('he-IL')}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-3 text-sm">
        {DOMAIN_ORDER.map((d) => <span key={d} className="flex items-center gap-1"><span className="h-3 w-3 rounded" style={{ background: DOMAINS[d].color }} />{DOMAINS[d].short}</span>)}
      </div>
      <p className="mt-1 text-center text-xs text-navy-600">המדד (1–100) הוא אינדיקטור פנימי למעקב מגמה בלבד, ואינו ציון.</p>
    </div>
  );
}
