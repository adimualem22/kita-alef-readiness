import React, { useEffect } from 'react';
import { INTRO_TITLE, INTRO_START } from '../data/introData.js';
import { ShapeSvg } from './Visual.jsx';
import { WordPicture } from './Painted.jsx';
import ScriptBox from './ScriptBox.jsx';
import ReadAgainButton from './ReadAgainButton.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound } from '../utils/sfx.js';

const ink = { fill: 'none', stroke: '#1e293b', strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' };

function PaperExample({ type }) {
  const paper = (children, label) => (
    <svg viewBox="0 0 240 160" className="mx-auto w-full max-w-xs" role="img" aria-label={label}>
      <rect x="6" y="6" width="228" height="148" rx="6" fill="#fff" stroke="#cbd5e1" strokeWidth="2" />
      {children}
    </svg>
  );
  if (type === 'name') return paper(<text x="120" y="95" textAnchor="middle" fontSize="48" fontStyle="italic" fill="#334155" transform="rotate(-3 120 80)">תמר</text>, 'דוגמה לשם כתוב על דף');
  if (type === 'words') {
    return paper(<>
      <text x="60" y="70" textAnchor="middle" fontSize="44">☀️</text>
      <text x="170" y="82" textAnchor="middle" fontSize="40" fontStyle="italic" fill="#334155">שמש</text>
      <line x1="120" x2="220" y1="92" y2="92" stroke="#cbd5e1" />
    </>, 'דוגמה לכתיבת מילה');
  }
  if (type === 'person') {
    return paper(<g {...ink}>
      <circle cx="120" cy="40" r="17" /><path d="M110 36 v2 M130 36 v2" /><path d="M111 46 q9 8 18 0" />
      <path d="M106 26 q14 -14 28 0" /><path d="M120 57 v48" /><path d="M120 70 l-30 22 M120 70 l30 22" />
      <path d="M120 105 l-22 38 M120 105 l22 38" /><circle cx="88" cy="94" r="3" /><circle cx="152" cy="94" r="3" />
    </g>, 'דוגמה לציור אדם שלם');
  }
  if (type === 'shapes') {
    return paper(<g {...ink}>
      <path d="M40 40 q-18 0 -18 22 q4 20 24 16 q18 -6 12 -26 q-6 -14 -18 -12 z" />
      <path d="M96 30 l44 2 l-2 44 l-42 -2 z" />
      <path d="M172 76 l24 -44 l22 46 z" />
      <path d="M44 112 l40 38 M84 112 l-42 38" />
    </g>, 'דוגמה לצורות שהועתקו');
  }
  return paper(<>
    <path d="M20 40 H220" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
    <path d="M20 100 q50 -40 100 0 t100 0" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
    <text x="120" y="24" textAnchor="middle" fontSize="16">✂️</text>
  </>, 'דוגמה לקווי גזירה');
}

function Example({ ex }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {ex.words && <div className="flex items-center gap-3 text-4xl">{ex.words.map((x, i) => <React.Fragment key={x}>{i > 0 && '↔'}<div className="h-24 w-24"><WordPicture label={x} /></div></React.Fragment>)}</div>}
      {ex.emoji && <div className="text-5xl leading-tight">{ex.emoji}</div>}
      {ex.shapes && (
        <div className="flex items-center justify-center gap-2">
          {['circle', 'square', 'triangle', 'rectangle'].map((s, i) => <ShapeSvg key={s} shape={s} size={58} color={['#38bdf8', '#34d399', '#fbbf24', '#f472b6'][i]} />)}
        </div>
      )}
      {ex.paper && <PaperExample type={ex.paper} />}
      {ex.lines?.map((l) => <p key={l} className="text-xl font-bold leading-snug text-navy-800">{l}</p>)}
    </div>
  );
}

// Pre-task explanation card. Never scored; leads into the real task items.
export default function IntroCard({ intro, onStart }) {
  const { speakAuto } = useHebrewTTS();
  useEffect(() => { const t = setTimeout(() => speakAuto(intro.speechText), 350); return () => clearTimeout(t); }, [intro.speechText]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="flex flex-col gap-4">
      <ScriptBox />
      <h2 className="text-center text-2xl font-extrabold text-navy-800">{INTRO_TITLE}</h2>
      <div className="rounded-2xl bg-sky-100 p-4 text-center text-lg font-medium leading-relaxed text-navy-800">{intro.how}</div>
      <div className="rounded-3xl border-4 border-dashed border-sun-400 bg-white p-4 shadow">
        <div className="mb-2 text-center text-sm font-bold text-amber-700">דוגמה</div>
        <Example ex={intro.example} />
      </div>
      <div className="flex justify-center"><ReadAgainButton text={intro.speechText} /></div>
      <button type="button" onClick={() => { tapSound(); onStart(); }}
        className="tap w-full rounded-3xl bg-mint-500 py-4 text-2xl font-extrabold text-white shadow-lg active:scale-95">{INTRO_START}</button>
    </div>
  );
}
