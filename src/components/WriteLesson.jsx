import React, { useEffect, useRef, useState } from 'react';
import { letterByCh, strip } from '../data/vocab.js';
import { STROKES } from '../data/letterStrokes.js';
import { checkTrace, strokeCoverage } from '../utils/traceMatch.js';
import { saveLetter } from '../utils/letterProgress.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';
import ScriptBox from './ScriptBox.jsx';

const d = (line) => line.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
const LEVELS = 3; // 0: follow a clear line · 1: faint dots · 2: alone
const TITLE = ['עוברים עם האצבע על הקו', 'עכשיו הקו חלש', 'עכשיו לבד!'];
const SPEECH = [
  (n) => `עִבְרוּ עִם הָאֶצְבַּע עַל הַקַּו שֶׁל הָאוֹת ${n}. מַתְחִילִים מֵהַנְּקֻדָּה.`,
  (n) => `יוֹפִי! עַכְשָׁו הַקַּו חַלָּשׁ. כִּתְבוּ שׁוּב אֶת הָאוֹת ${n}.`,
  (n) => `עַכְשָׁו לְבַד! כִּתְבוּ אֶת הָאוֹת ${n}.`,
];

function Pad({ ch, level, help, ink, setInk, locked, onLift }) {
  const svg = useRef(null);
  const drawing = useRef(null);
  const at = (e) => {
    const r = svg.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 110 - 5, ((e.clientY - r.top) / r.height) * 110 - 3];
  };
  const down = (e) => {
    if (locked || drawing.current) return;
    e.preventDefault();
    try { svg.current.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const lines = [...ink, [at(e)]];
    drawing.current = { id: e.pointerId, lines };
    setInk(lines);
  };
  const move = (e) => {
    const cur = drawing.current;
    if (!cur || cur.id !== e.pointerId) return;
    const last = cur.lines[cur.lines.length - 1]; const p = at(e); const q = last[last.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.2) return;
    cur.lines = [...cur.lines.slice(0, -1), [...last, p]];
    setInk(cur.lines);
  };
  const up = (e) => {
    const cur = drawing.current;
    if (!cur || cur.id !== e.pointerId) return;
    drawing.current = null;
    onLift(cur.lines);
  };
  const strokes = STROKES[ch];
  const guided = level === 0 || help;
  const next = guided ? strokes.findIndex((s) => strokeCoverage(s, ink, 12) < 0.8) : -1;
  return (
    <svg ref={svg} viewBox="-5 -3 110 110" role="img" aria-label="לוח כתיבה" data-testid="write-pad"
      className="aspect-square w-full max-w-[min(21rem,46vh)] touch-none select-none rounded-[2rem] border-4 border-sun-300 bg-white shadow-lg"
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <path d="M0 20 H100 M0 85 H100" stroke="#cfd8f2" strokeWidth="0.8" />
      {guided && strokes.map((s, i) => <path key={i} d={d(s)} fill="none" stroke="#ffe0c7" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />)}
      {(guided || level === 1) && strokes.map((s, i) => <path key={i} d={d(s)} fill="none" stroke={guided ? '#f9733f' : '#c3c9de'} strokeWidth={guided ? 1.6 : 2.6} strokeDasharray={guided ? '3 3' : '0.1 6'} strokeLinecap="round" strokeLinejoin="round" />)}
      {ink.map((s, i) => <path key={i} d={s.length > 1 ? d(s) : `${d(s)} l0.1 0`} fill="none" stroke={locked ? '#16a888' : '#5b63e6'} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />)}
      {next >= 0 && !locked && (
        <g pointerEvents="none">
          <circle cx={strokes[next][0][0]} cy={strokes[next][0][1]} r="5" fill="#16a888" stroke="#fff" strokeWidth="1.5" />
          <circle key={`${ch}-${next}`} r="4" fill="#ffb020" className="motion-reduce:hidden"><animateMotion path={d(strokes[next])} dur="2.6s" repeatCount="indefinite" /></circle>
        </g>
      )}
    </svg>
  );
}

// Writing game: every letter is traced over a line, then over faint dots, then written alone.
// The drawing is checked by itself; after a few tries the line comes back to help, and nobody is stuck.
export default function WriteLesson({ letters, start = 0, onStep, onDone }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const total = letters.length * LEVELS;
  const [step, setStep] = useState(start < total ? start : 0);
  const [ink, setInk] = useState([]);
  const [misses, setMisses] = useState(0);
  const [right, setRight] = useState(false);
  const [hint, setHint] = useState('');
  const timer = useRef(0);
  const ch = letters[Math.floor(step / LEVELS)];
  const level = step % LEVELS;
  const l = letterByCh(ch);
  const help = level > 0 && misses >= 2;
  const speech = SPEECH[level](l.name);

  useEffect(() => { onStep?.(step); speakAuto(speech); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { clearTimeout(timer.current); stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const advance = (n = misses) => {
    if (level === LEVELS - 1) saveLetter(ch, { wrote: n < 2 ? 'alone' : n < 5 ? 'help' : 'notyet' });
    if (step + 1 >= total) { onDone(); return; }
    setInk([]); setMisses(0); setRight(false); setHint(''); setStep(step + 1);
  };
  const pass = () => {
    setRight(true); setHint(''); sparkle(); emitCompanion('cheer');
    if (level === LEVELS - 1) speakAuto(`כָּל הַכָּבוֹד! כְּתַבְתֶּם ${l.name} לְבַד!`);
    timer.current = setTimeout(() => advance(), level === LEVELS - 1 ? 2400 : 1100);
  };
  const test = (lines) => checkTrace(ch, lines, { free: level === 2 && !help });
  // Lifting the finger passes a finished letter at once; an unfinished one just waits for the next stroke.
  const lift = (lines) => { if (!right && lines.length >= STROKES[ch].length && test(lines).ok) pass(); };
  const check = () => {
    tapSound();
    const r = test(ink);
    if (r.ok) { pass(); return; }
    const n = misses + 1; setMisses(n); softTry(); emitCompanion('try');
    if (n >= 5) { setHint('עוד נתרגל את האות הזאת 💛'); setRight(true); speak('עוֹד נְתַרְגֵּל אֶת הָאוֹת הַזֹּאת. מַמְשִׁיכִים!'); timer.current = setTimeout(() => advance(n), 2200); return; }
    const [t, s] = r.reason === 'lookalike' ? [`זה נראה כמו ${r.like}. ננסה ${ch}`, `זֶה דּוֹמֶה לָאוֹת ${letterByCh(r.like).name}. נְנַסֶּה אֶת הָאוֹת ${l.name}`]
      : r.reason === 'offline' ? ['לאט לאט, על הקו', 'לְאַט לְאַט, נִשְׁאָרִים עַל הַקַּו']
        : ['כמעט! חסר עוד קצת', 'כִּמְעַט! חָסֵר עוֹד קְצָת. נְנַסֶּה שׁוּב'];
    setHint(t); setInk([]);
    speak(n >= 2 && level > 0 ? `${s}. הִנֵּה הַקַּו, הוּא יַעֲזֹר לָנוּ` : s);
  };

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <ScriptBox />
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-extrabold text-navy-800">{TITLE[level]}</h2>
        <button type="button" onClick={() => { tapSound(); speak(speech); }} aria-label="שומעים שוב" className="tap rounded-full bg-sky-400 px-4 py-2 text-xl text-white">🔊</button>
      </div>
      <p className="text-lg font-bold text-navy-600">האות {strip(l.name)} {l.anchor.e}</p>
      <Pad key={step} ch={ch} level={level} help={help} ink={ink} setInk={setInk} locked={right} onLift={lift} />
      {hint ? <div className="pop rounded-2xl bg-sky-50 px-4 py-2 text-lg font-bold text-navy-700">💡 {hint}</div>
        : right ? <div className="pop text-3xl font-extrabold text-amber-600">⭐ יופי! ⭐</div> : null}
      {!right && (
        <div className="flex gap-3">
          <button type="button" disabled={!ink.length} onClick={() => { tapSound(); setInk([]); }} className="tap rounded-2xl bg-white px-6 py-3 text-lg font-bold text-navy-700 shadow disabled:opacity-40">🧽 מוחקים</button>
          <button type="button" disabled={!ink.length} onClick={check} className="tap rounded-2xl bg-mint-400 px-8 py-3 text-xl font-bold text-white shadow-md disabled:opacity-40">סיימתי ✓</button>
        </div>
      )}
    </div>
  );
}
