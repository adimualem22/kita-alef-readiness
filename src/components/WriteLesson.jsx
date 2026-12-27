import React, { useEffect, useRef, useState } from 'react';
import { letterByCh, letterSound, soundText, strip } from '../data/vocab.js';
import { STROKES } from '../data/letterStrokes.js';
import { checkTrace, strokeCoverage } from '../utils/traceMatch.js';
import { saveLetter } from '../utils/letterProgress.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';
import { useApp } from '../context/AppContext.jsx';
import river from '../assets/dino/river.webp';
import ScriptBox from './ScriptBox.jsx';
import Painted, { Guide } from './Painted.jsx';
import Valley, { hostOf } from './Valley.jsx';

const d = (line) => line.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
const LEVELS = 3; // 0: follow a clear line · 1: faint dots · 2: alone
const TITLE = ['עוברים עם האצבע על הקו', 'עכשיו הקו חלש', 'עכשיו לבד!'];
const INTRO = 'בּוֹאוּ נִבְנֶה שְׁבִיל אֲבָנִים אֶל הַתִּינוֹק!';
const SPEECH = [
  (n) => `עִבְרוּ עִם הָאֶצְבַּע עַל הַקַּו שֶׁל הָאוֹת ${n}. מַתְחִילִים מֵהַנְּקֻדָּה.`,
  (n) => `יוֹפִי! עַכְשָׁו הַקַּו חַלָּשׁ. כִּתְבוּ שׁוּב אֶת הָאוֹת ${n}.`,
  (n) => `עַכְשָׁו לְבַד! כִּתְבוּ אֶת הָאוֹת ${n}.`,
];

const size = (n) => `calc(var(--s) * ${n})`;
// Where the babies wait over the river: [distance from the middle, distance from the bottom, size].
// Front row: the letter being written. Back row: the letter before it.
const NEAR = [[0.095, 0.69, 0.088], [0.005, 0.678, 0.088], [-0.085, 0.668, 0.088]];
const FAR = [[0.12, 0.745, 0.066], [0.035, 0.74, 0.066], [-0.05, 0.737, 0.066]];
const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// A stepping stone every GAP units along each stroke, so stones stay put while the stroke grows.
const GAP = 9;
function stonesOn(lines) {
  return lines.flatMap((line, k) => {
    const out = [{ id: `${k}-0`, p: line[0] }];
    let left = GAP;
    for (let i = 1; i < line.length; i += 1) {
      const [a, b] = [line[i - 1], line[i]];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let at = left;
      for (; at <= len; at += GAP) out.push({ id: `${k}-${out.length}`, p: [a[0] + ((b[0] - a[0]) * at) / len, a[1] + ((b[1] - a[1]) * at) / len] });
      left = at - len;
    }
    if (GAP - left > 3) out.push({ id: `${k}-end`, p: line[line.length - 1] }); // the stone under the fingertip
    return out;
  });
}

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
    <div className="river-pad absolute z-10">
      <svg ref={svg} viewBox="-5 -3 110 110" role="img" aria-label="לוח כתיבה" data-testid="write-pad" className="absolute inset-0 h-full w-full touch-none select-none"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {guided && strokes.map((s, i) => <path key={i} d={d(s)} fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />)}
        {(guided || level === 1) && strokes.map((s, i) => <path key={i} d={d(s)} fill="none" stroke={guided ? '#e8590c' : '#fff'} strokeWidth={guided ? 1.6 : 3.4} strokeDasharray={guided ? '3 3' : '0.1 6.5'} strokeLinecap="round" strokeLinejoin="round" />)}
        {ink.map((s, i) => <path key={i} d={s.length > 1 ? d(s) : `${d(s)} l0.1 0`} fill="none" stroke="#f3e3bd" strokeOpacity="0.9" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />)}
      </svg>
      {stonesOn(ink).map(({ id, p }, i) => (
        <div key={id} className="stone-pop pointer-events-none absolute" style={{ width: '12.5%', height: '9.4%', left: `${((p[0] + 5) / 110) * 100 - 6.25}%`, top: `${((p[1] + 3) / 110) * 100 - 4.7}%` }}><Painted strip="stones" frame={(i * 5) % 6} /></div>
      ))}
      {next >= 0 && !locked && (
        <svg viewBox="-5 -3 110 110" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
          <circle cx={strokes[next][0][0]} cy={strokes[next][0][1]} r="5" fill="#16a888" stroke="#fff" strokeWidth="1.5" />
          <circle key={`${ch}-${next}`} r="4" fill="#ffb020" stroke="#fff" className="motion-reduce:hidden"><animateMotion path={d(strokes[next])} dur="2.6s" repeatCount="indefinite" /></circle>
        </svg>
      )}
    </div>
  );
}

// Writing game at the river: the finger lays stepping stones, and over the finished letter the guide crosses to a
// baby dinosaur that waits on the other side. Every letter is traced over a line, then over faint dots, then written alone.
// The drawing is checked by itself; after a few tries the line comes back to help, and nobody is stuck.
export default function WriteLesson({ letters, start = 0, onStep, onDone, onExit, onSkip }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const total = letters.length * LEVELS;
  const [step, setStep] = useState(start < total ? start : 0);
  const [ink, setInk] = useState([]);
  const [misses, setMisses] = useState(0);
  const [right, setRight] = useState(false);
  const [hint, setHint] = useState('');
  const [trip, setTrip] = useState(''); // '' | go | there
  const { profile } = useApp();
  const actor = useRef(null);
  const alive = useRef(true);
  const ch = letters[Math.floor(step / LEVELS)];
  const level = step % LEVELS;
  const l = letterByCh(ch);
  const help = level > 0 && misses >= 2;
  const first = useRef(true);
  const speech = SPEECH[level](letterSound(l));

  useEffect(() => { onStep?.(step); speakAuto(first.current ? `${INTRO} ${speech}` : speech); first.current = false; }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const advance = (n = misses) => {
    if (level === LEVELS - 1) saveLetter(ch, { wrote: n < 2 ? 'alone' : n < 5 ? 'help' : 'notyet' });
    if (step + 1 >= total) { onDone(); return; }
    setInk([]); setMisses(0); setRight(false); setHint(''); setTrip(''); setStep(step + 1);
  };
  const wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  // The guide hops from the bank over the stones, in the order they were written, to the baby on the other side.
  const cross = async (lines, n) => {
    setTrip('go');
    await wait(60);
    const el = actor.current;
    if (el && !calm()) {
      const scene = el.offsetParent.getBoundingClientRect();
      const pad = el.offsetParent.querySelector('[data-testid="write-pad"]').getBoundingClientRect();
      const pic = el.offsetParent.querySelector('.valley-pic').getBoundingClientRect();
      const s = pic.height; const w = el.offsetWidth;
      const home = [el.offsetLeft + w / 2, el.offsetTop + el.offsetHeight, 1];
      const stones = stonesOn(lines); const skip = Math.max(1, Math.ceil(stones.length / 8));
      const path = stones.filter((_, i) => i % skip === 0 || i === stones.length - 1)
        .map(({ p }) => [pad.left - scene.left + ((p[0] + 5) / 110) * pad.width, pad.top - scene.top + ((p[1] + 3.5) / 110) * pad.height, 0.62]);
      const [x, y] = NEAR[level];
      const stops = [home, ...path, [pic.left - scene.left + pic.width / 2 + (x - 0.075) * s, pic.bottom - scene.top - y * s, 0.55]];
      const inner = el.firstChild;
      for (let i = 1; i < stops.length && alive.current; i += 1) {
        const [a, b] = [stops[i - 1], stops[i]];
        const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const ms = Math.min(430, 150 + far * 0.9); const t0 = performance.now();
        inner.style.transform = b[0] < a[0] - 4 ? 'scaleX(-1)' : '';
        tapSound();
        for (let t = 0; t < 1 && alive.current;) {
          await new Promise(requestAnimationFrame);
          t = Math.min(1, (performance.now() - t0) / ms);
          const at = (k) => a[k] + (b[k] - a[k]) * t;
          const up = Math.sin(Math.PI * t) * Math.min(s * 0.05, 14 + far * 0.25);
          el.style.transform = `translate(${at(0) - home[0]}px, ${at(1) - home[1] - up}px) scale(${at(2)})`;
        }
      }
      inner.style.transform = '';
    }
    if (!alive.current) return;
    setTrip('there'); sparkle();
    await wait(level === LEVELS - 1 ? 1700 : 1000);
    if (alive.current) advance(n);
  };
  const pass = (lines) => {
    setRight(true); setHint(''); sparkle(); emitCompanion('cheer');
    if (level === LEVELS - 1) speakAuto(`כָּל הַכָּבוֹד! כְּתַבְתֶּם אֶת ${letterSound(l)} לְבַד!`);
    cross(lines, misses);
  };
  const test = (lines) => checkTrace(ch, lines, { free: level === 2 && !help });
  // Lifting the finger passes a finished letter at once; an unfinished one just waits for the next stroke.
  const lift = (lines) => { if (!right && lines.length >= STROKES[ch].length && test(lines).ok) pass(lines); };
  const check = () => {
    tapSound();
    const r = test(ink);
    if (r.ok) { pass(ink); return; }
    const n = misses + 1; setMisses(n); softTry(); emitCompanion('try');
    if (n >= 5) { setHint('עוד נתרגל את האות הזאת 💛'); setRight(true); setInk(STROKES[ch]); speak('עוֹד נְתַרְגֵּל אֶת הָאוֹת הַזֹּאת. מַמְשִׁיכִים!'); cross(STROKES[ch], n); return; }
    const [t, s] = r.reason === 'lookalike' ? [`זה נראה כמו ${r.like}. ננסה ${ch}`, `זֶה דּוֹמֶה לָאוֹת ${letterSound(letterByCh(r.like))}. נְנַסֶּה אֶת הָאוֹת ${letterSound(l)}`]
      : r.reason === 'offline' ? ['לאט לאט, על הקו', 'לְאַט לְאַט, נִשְׁאָרִים עַל הַקַּו']
        : ['כמעט! חסר עוד קצת', 'כִּמְעַט! חָסֵר עוֹד קְצָת. נְנַסֶּה שׁוּב'];
    setHint(t); setInk([]);
    speak(n >= 2 && level > 0 ? `${s}. הִנֵּה הַקַּו, הוּא יַעֲזֹר לָנוּ` : s);
  };

  const nth = Math.floor(step / LEVELS);
  const babies = Array.from({ length: level + 1 }, (_, k) => [nth * LEVELS + k, NEAR[k]]);
  if (nth > 0) FAR.forEach((spot, k) => babies.push([(nth - 1) * LEVELS + k, spot]));
  const draw = (lines) => { if (hint) setHint(''); setInk(lines); };

  return (
    <Valley picture={river} className="river" pose={trip ? null : 'listen'} arriving={!trip} key="river" letters={letters} lit={letters.slice(0, nth + (right && level === LEVELS - 1 ? 1 : 0))}
      onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      {babies.map(([k, [x, y, w]]) => (
        <div key={k} className="absolute z-[8] transition-all duration-1000" style={{ width: size(w), height: size(w), left: `calc(50% + ${size(x - w / 2)})`, bottom: `calc(${size(y)} - var(--dy))` }}>
          <div className="baby-pop h-full w-full"><div className={`h-full w-full ${k === step || trip === 'there' ? 'baby-hop' : 'breathe'}`} style={{ animationDelay: `${k * -0.35}s`, animationDuration: k === step && trip !== 'there' ? '1.3s' : undefined }}><Painted strip="babies" frame={k % 6} /></div></div>
        </div>
      ))}
      <Pad key={step} ch={ch} level={level} help={help} ink={ink} setInk={draw} locked={right} onLift={lift} />
      {trip && (
        <div ref={actor} className="valley-host pointer-events-none absolute z-[25]" style={{ transformOrigin: '50% 100%' }}>
          <div className="h-full w-full"><div className={`h-full w-full ${trip === 'there' ? 'baby-hop' : ''}`}><Guide id={hostOf(profile)} pose={trip === 'there' ? 'cheer' : 'jump'} /></div></div>
        </div>
      )}
      <div dir="rtl" className="river-title pointer-events-none absolute z-30 flex flex-col items-center text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <div>
            <h2 className="text-xl font-extrabold text-navy-800">{TITLE[level]}</h2>
            <p className="text-base font-bold text-navy-600">האות {soundText(l)} {l.anchor.e}</p>
          </div>
          <button type="button" onClick={() => { tapSound(); speak(speech); }} aria-label="שומעים שוב" className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white">🔊</button>
        </div>
      </div>
      <div dir="rtl" className="river-tools pointer-events-none absolute z-30 flex flex-col items-center gap-2">
        {hint && <div className="pop rounded-2xl bg-sky-50 px-4 py-2 text-lg font-bold text-navy-700 shadow-lg">💡 {hint}</div>}
        {!right && (
          <div className="pointer-events-auto flex gap-2">
            <button type="button" aria-label="מוחקים" disabled={!ink.length} onClick={() => { tapSound(); setInk([]); }} className="tap h-14 w-14 rounded-2xl bg-white/90 text-2xl shadow-md disabled:opacity-50">🧽</button>
            <button type="button" disabled={!ink.length} onClick={check} className="tap h-14 rounded-2xl bg-mint-400 px-6 text-xl font-bold text-white shadow-md disabled:opacity-60">סיימתי ✓</button>
          </div>
        )}
      </div>
    </Valley>
  );
}
