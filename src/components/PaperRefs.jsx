import React from 'react';
import { ShapeSvg } from './Visual.jsx';

const stroke = { fill: 'none', stroke: '#0f172a', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' };

export function ShapesRef() {
  return (
    <div className="grid grid-cols-2 gap-3" aria-label="צורות להעתקה">
      {[
        <circle key="c" cx="50" cy="50" r="38" {...stroke} />,
        <rect key="s" x="14" y="14" width="72" height="72" {...stroke} />,
        <polygon key="t" points="50,12 90,86 10,86" {...stroke} />,
        <g key="x"><line x1="16" y1="16" x2="84" y2="84" {...stroke} /><line x1="84" y1="16" x2="16" y2="84" {...stroke} /></g>,
      ].map((g, i) => (
        <div key={i} className="flex items-center justify-center rounded-2xl bg-white p-2 shadow">
          <svg viewBox="0 0 100 100" width="110" height="110" role="img" aria-label={['עיגול', 'ריבוע', 'משולש', 'איקס'][i]}>{g}</svg>
        </div>
      ))}
    </div>
  );
}

export function CuttingRef() {
  return (
    <div className="rounded-2xl bg-white p-3 shadow" aria-label="קווים לגזירה">
      <svg viewBox="0 0 300 150" width="100%" role="img" aria-label="קו ישר וקו מעוגל לגזירה">
        <text x="150" y="16" textAnchor="middle" fontSize="14" fill="#475569">✂️ קו ישר</text>
        <line x1="20" y1="30" x2="280" y2="30" stroke="#0f172a" strokeWidth="3" strokeDasharray="8 6" strokeLinecap="round" />
        <text x="150" y="68" textAnchor="middle" fontSize="14" fill="#475569">✂️ קו מעוגל</text>
        <path d="M20 120 Q 80 70 150 105 T 280 105" fill="none" stroke="#0f172a" strokeWidth="3" strokeDasharray="8 6" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function WordsRef({ words }) {
  return (
    <div className="flex justify-center gap-4">
      {words.map((w) => (
        <div key={w.n} className="flex flex-col items-center rounded-2xl bg-white p-3 shadow"><span className="text-6xl">{w.e}</span></div>
      ))}
    </div>
  );
}

export { ShapeSvg };
