import React, { useEffect, useMemo, useRef, useState } from 'react';
import { letterByCh, letterName, nameText, strip } from '../data/vocab.js';
import { STROKES } from '../data/letterStrokes.js';
import { checkTrace, densify, lengthOf } from '../utils/traceMatch.js';
import { saveLetter } from '../utils/letterProgress.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { emitCompanion } from '../utils/companion.js';
import { sparkle, tapSound } from '../utils/sfx.js';
import { useApp } from '../context/AppContext.jsx';
import river from '../assets/dino/river.webp';
import ScriptBox from './ScriptBox.jsx';
import Painted, { Guide } from './Painted.jsx';
import Valley, { hostOf } from './Valley.jsx';

const d = (line) => line.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
// Six rounds for every letter, five of them with the ball: three on a clear line, two on faint dots. In the last one
// the child chooses: with the ball or alone. Writing alone is an offer, never a demand, so that nobody ends up frustrated.
export const WRITE_ROUNDS = 6;
const LAST = WRITE_ROUNDS - 1;
const TITLE = ['מושכים את הכדור לאורך האות', 'עוד פעם, לאט לאט', 'ועוד פעם, איזה יופי!', 'עכשיו הקו חלש', 'שוב על הקו החלש', 'איך בא לכם לכתוב?'];
const INTRO = 'בּוֹאוּ נִבְנֶה שְׁבִיל אֲבָנִים אֶל הַתִּינוֹק!';
const SPEECH = [
  (n) => `שִׂימוּ אֶצְבַּע עַל הַכַּדּוּר, וּמִשְׁכוּ אוֹתוֹ לְאֹרֶךְ הָאוֹת ${n}.`,
  (n) => `יוֹפִי! עוֹד פַּעַם, לְאַט לְאַט. ${n}.`,
  (n) => `אֵיזֶה יֹפִי! מוֹשְׁכִים עוֹד פַּעַם אֶת הָאוֹת ${n}.`,
  (n) => `כָּל הַכָּבוֹד! עַכְשָׁו הַקַּו חַלָּשׁ, וְהַכַּדּוּר עוֹזֵר. ${n}.`,
  (n) => `נֶהְדָּר! עוֹד פַּעַם עִם הַכַּדּוּר. ${n}.`,
  (n) => `אֵיךְ בָּא לָכֶם לִכְתֹּב אֶת הָאוֹת ${n}? עִם הַכַּדּוּר, אוֹ לְבַד?`,
];
const WITH_BALL = (n) => `כּוֹתְבִים עִם הַכַּדּוּר אֶת הָאוֹת ${n}.`;
const ALONE = (n) => `מִשְׁכוּ אֶת הָאֶצְבַּע, וְכִתְבוּ אֶת הָאוֹת ${n}. הַכַּדּוּר כָּאן אִם תִּרְצוּ עֶזְרָה.`;
// A baby waits for every two rounds: the guide crosses the river after the second, fourth and sixth.
const PAIRS = WRITE_ROUNDS / 2;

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

const at = (el, e) => {
  const r = el.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 110 - 5, ((e.clientY - r.top) / r.height) * 110 - 3];
};
const gapOf = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const grab = (el, e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } };

// The board under the finger. The touches land on one plain layer that never changes while the letter is redrawn, and the
// browser is told not to use them for scrolling: otherwise a phone takes the finger away after the first millimetre.
function Board({ onDown, onMove, onUp, children }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current; const keep = (e) => { if (e.cancelable) e.preventDefault(); };
    const kinds = ['touchstart', 'touchmove'];
    kinds.forEach((k) => el.addEventListener(k, keep, { passive: false }));
    return () => kinds.forEach((k) => el.removeEventListener(k, keep));
  }, []);
  const on = (fn) => (e) => fn(e, box.current);
  return (
    <>
      <svg viewBox="-5 -3 110 110" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full select-none">{children}</svg>
      <div ref={box} role="img" aria-label="לוח כתיבה" data-testid="write-pad" className="absolute inset-0 select-none" style={{ touchAction: 'none' }}
        onPointerDown={on(onDown)} onPointerMove={on(onMove)} onPointerUp={on(onUp)} onPointerCancel={on(onUp)} />
    </>
  );
}

// The line the finger leaves behind: one unbroken band.
function Line({ line }) {
  const path = line.length > 1 ? d(line) : `${d(line)} l0.1 0`;
  return ['#8a5a2b', '#ffd36b'].map((c, i) => <path key={c} d={path} fill="none" stroke={c} strokeWidth={i ? 8 : 11} strokeLinecap="round" strokeLinejoin="round" />);
}

const REACH = 17; // how far beside the line the finger may be (the letter box is 100 wide)
const NEAR_END = 6; // points of the line (1.5 apart) that may be missing at its end
const AHEAD = 14; // how much of the line one small movement may cover, so that no part can be jumped over

// Guided writing: the finger pulls a ball along the letter, stroke by stroke, in the direction it is written.
// The ball only moves with a dragging finger. It waits where the finger left it, and tapping does nothing.
function PullPad({ ch, faint, onDone, onTap, onPull }) {
  const strokes = useMemo(() => STROKES[ch].map((s) => densify(s, 1.5)), [ch]);
  const [pos, setPos] = useState([0, 0]); // stroke, point on it
  const now = useRef(pos);
  const pull = useRef(null);
  const [held, setHeld] = useState(false);

  const follow = (p) => {
    const cur = pull.current; const [k, i] = now.current;
    if (k >= strokes.length) return;
    const pts = strokes[k];
    if (!cur.on) {
      if (gapOf(p, pts[i]) > (cur.fresh ? REACH : 9)) return;
      cur.on = true; setHeld(true);
    }
    let best = i; let min = gapOf(p, pts[i]);
    for (let j = i + 1, far = 0; j < pts.length; j += 1) {
      far += gapOf(pts[j - 1], pts[j]);
      if (far > AHEAD) break;
      const g = gapOf(p, pts[j]);
      if (g < min) { min = g; best = j; }
    }
    if (min > REACH || best === i) return;
    if (!cur.moved) { cur.moved = true; onPull(); }
    if (best >= pts.length - 1 - NEAR_END) { now.current = [k + 1, 0]; cur.on = false; cur.fresh = false; setHeld(false); tapSound(); } else now.current = [k, best];
    setPos(now.current);
    if (now.current[0] >= strokes.length) { pull.current = null; onDone(STROKES[ch]); }
  };
  const down = (e, el) => {
    if (pull.current || now.current[0] >= strokes.length) return;
    grab(el, e);
    const p = at(el, e);
    pull.current = { id: e.pointerId, last: p, on: false, fresh: true, moved: false };
    const [k, i] = now.current;
    if (gapOf(p, strokes[k][i]) <= REACH) { pull.current.on = true; setHeld(true); }
  };
  const move = (e, el) => {
    const cur = pull.current;
    if (!cur || cur.id !== e.pointerId) return;
    const p = at(el, e); const from = cur.last;
    const n = Math.max(1, Math.ceil(gapOf(from, p) / 3)); // a quick finger reports few points: walk the way between them
    cur.last = p;
    for (let j = 1; j <= n && pull.current; j += 1) follow([from[0] + ((p[0] - from[0]) * j) / n, from[1] + ((p[1] - from[1]) * j) / n]);
  };
  const up = (e) => {
    const cur = pull.current;
    if (!cur || cur.id !== e.pointerId) return;
    pull.current = null; setHeld(false);
    if (!cur.moved) onTap();
  };

  const [k, i] = pos;
  const pts = strokes[k];
  const ball = pts?.[i];
  const to = pts?.[Math.min(i + 5, pts.length - 1)];
  const strong = !faint;
  return (
    <Board onDown={down} onMove={move} onUp={up}>
      {strong && strokes.map((s, j) => <path key={j} d={d(s)} fill="none" stroke="#fff" strokeOpacity="0.65" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />)}
      {STROKES[ch].map((s, j) => <path key={j} d={d(s)} fill="none" stroke={strong ? '#e8590c' : '#fff'} strokeWidth={strong ? 1.6 : 3.4} strokeDasharray={strong ? '3 3' : '0.1 6.5'} strokeLinecap="round" strokeLinejoin="round" />)}
      {strokes.slice(0, k).map((s, j) => <Line key={j} line={s} />)}
      {ball && i > 0 && <Line line={pts.slice(0, i + 1)} />}
      {ball && (
        <g data-testid="pull-ball" transform={`translate(${ball[0]} ${ball[1]}) rotate(${(Math.atan2(to[1] - ball[1], to[0] - ball[0]) * 180) / Math.PI})`}>
          <circle r={held ? 9.5 : 7.5} fill="#16a888" stroke="#fff" strokeWidth="1.8" />
          <path d="M-3.4 0H3M0.2 -3.2L3.6 0L0.2 3.2" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {ball && !held && (
        <text key={`${k}-${i}`} fontSize="17" x="-6" y="16" aria-hidden className="pointer-events-none motion-reduce:hidden">👆
          <animateMotion path={d(pts.slice(i))} dur={`${Math.max(1.4, lengthOf(pts.slice(i)) / 38)}s`} repeatCount="indefinite" />
        </text>
      )}
    </Board>
  );
}

// Writing alone: the finger draws freely and leaves an unbroken line. A tap leaves nothing.
function FreePad({ ink, setInk, onLift, onTap }) {
  const drawing = useRef(null);
  const down = (e, el) => {
    if (drawing.current) return;
    grab(el, e);
    drawing.current = { id: e.pointerId, before: ink, line: [at(el, e)] };
  };
  const move = (e, el) => {
    const cur = drawing.current;
    if (!cur || cur.id !== e.pointerId) return;
    const p = at(el, e);
    if (gapOf(p, cur.line[cur.line.length - 1]) < 1.2) return;
    cur.line = [...cur.line, p];
    setInk([...cur.before, cur.line]);
  };
  const up = (e) => {
    const cur = drawing.current;
    if (!cur || cur.id !== e.pointerId) return;
    drawing.current = null;
    if (lengthOf(cur.line) < 6) { setInk(cur.before); onTap(); return; }
    onLift([...cur.before, cur.line]);
  };
  return <Board onDown={down} onMove={move} onUp={up}>{ink.map((s, i) => <Line key={i} line={s} />)}</Board>;
}

// The finished letter turns into stepping stones, one after the other.
function Stones({ lines }) {
  return (
    <div data-testid="write-pad" className="absolute inset-0">
      {stonesOn(lines).map(({ id, p }, i) => (
        <div key={id} className="stone-pop pointer-events-none absolute" style={{ animationDelay: `${i * 22}ms`, width: '12.5%', height: '9.4%', left: `${((p[0] + 5) / 110) * 100 - 6.25}%`, top: `${((p[1] + 3) / 110) * 100 - 4.7}%` }}><Painted strip="stones" frame={(i * 5) % 6} /></div>
      ))}
    </div>
  );
}

// Writing game at the river: the finger pulls a ball along the letter, the finished letter turns into stepping stones,
// and the guide crosses them to a baby dinosaur on the other side. Free writing is
// checked by itself; when it is not the letter yet, the line and the ball come back at once, with no word about a mistake.
export default function WriteLesson({ letters, start = 0, onStep, onDone, onExit, onSkip }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const total = letters.length * WRITE_ROUNDS;
  const [step, setStep] = useState(start < total ? start : 0);
  const [ink, setInk] = useState([]);
  const [way, setWay] = useState(''); // last round: '' (not chosen yet) | ball | free
  const [right, setRight] = useState(false);
  const [hint, setHint] = useState('');
  const [trip, setTrip] = useState(''); // '' | go | there
  const { profile } = useApp();
  const actor = useRef(null);
  const alive = useRef(true);
  const ch = letters[Math.floor(step / WRITE_ROUNDS)];
  const level = step % WRITE_ROUNDS;
  const l = letterByCh(ch);
  const pair = Math.floor(level / 2);
  const asking = level === LAST && !way;
  const guided = level < LAST || way === 'ball';
  const first = useRef(true);
  const speech = (way === 'ball' ? WITH_BALL : way === 'free' ? ALONE : SPEECH[level])(letterName(l));

  useEffect(() => { onStep?.(step); speakAuto(first.current ? `${INTRO} ${speech}` : speech); first.current = false; }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { alive.current = true; return () => { alive.current = false; stop(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const advance = () => {
    if (level === LAST) saveLetter(ch, { wrote: way === 'free' ? 'alone' : 'help' });
    if (step + 1 >= total) { onDone(); return; }
    setInk([]); setWay(''); setRight(false); setHint(''); setTrip(''); setStep(step + 1);
  };
  const wait = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
  // The guide hops from the bank over the stones, in the order they were written, to the baby on the other side.
  const cross = async (lines) => {
    await wait(calm() ? 60 : 700); // the stones come up first
    if (!alive.current) return;
    if (level % 2 === 0) { await wait(700); if (alive.current) advance(); return; }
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
      const [x, y] = NEAR[pair];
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
    await wait(level === LAST ? 1700 : 1000);
    if (alive.current) advance();
  };
  const pass = (lines) => {
    setRight(true); setHint(''); sparkle(); emitCompanion('cheer');
    if (level === LAST) speakAuto(`כָּל הַכָּבוֹד! כְּתַבְתֶּם אֶת הָאוֹת ${letterName(l)}!`);
    cross(lines);
  };
  const traced = (lines) => { setInk(lines); pass(lines); };
  // A tap is not writing: remind the child to pull.
  const tapped = () => { setHint('לא מרימים את האצבע, מושכים!'); speak(guided ? 'שִׂימוּ אֶצְבַּע עַל הַכַּדּוּר, וּמִשְׁכוּ אוֹתוֹ בְּלִי לְהָרִים' : 'מִשְׁכוּ אֶת הָאֶצְבַּע בְּלִי לְהָרִים'); };
  // Lifting the finger passes a finished letter at once; an unfinished one just waits for the next stroke.
  const lift = (lines) => { if (!right && lines.length >= STROKES[ch].length && checkTrace(ch, lines).ok) pass(lines); };
  const choose = (w) => { tapSound(); setInk([]); setHint(''); setWay(w); speak((w === 'ball' ? WITH_BALL : ALONE)(letterName(l))); };
  const check = () => {
    tapSound();
    if (checkTrace(ch, ink).ok) { pass(ink); return; }
    setInk([]); setWay('ball'); setHint('הכדור בא לעזור 💚');
    speak(`יָפֶה שֶׁנִּסִּיתֶם! הַכַּדּוּר בָּא לַעֲזֹר. נִכְתֹּב יַחַד אֶת הָאוֹת ${letterName(l)}.`);
  };

  const nth = Math.floor(step / WRITE_ROUNDS);
  const babies = Array.from({ length: pair + 1 }, (_, k) => [nth * PAIRS + k, NEAR[k]]);
  if (nth > 0) FAR.forEach((spot, k) => babies.push([(nth - 1) * PAIRS + k, spot]));
  const draw = (lines) => { if (hint) setHint(''); setInk(lines); };

  return (
    <Valley picture={river} className="river" pose={trip ? null : 'listen'} arriving={!trip} key="river" letters={letters} lit={letters.slice(0, nth + (right && level === LAST ? 1 : 0))}
      onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      {babies.map(([k, [x, y, w]]) => (
        <div key={k} className="absolute z-[8] transition-all duration-1000" style={{ width: size(w), height: size(w), left: `calc(50% + ${size(x - w / 2)})`, bottom: `calc(${size(y)} - var(--dy))` }}>
          <div className="baby-pop h-full w-full"><div className={`h-full w-full ${k === nth * PAIRS + pair || trip === 'there' ? 'baby-hop' : 'breathe'}`} style={{ animationDelay: `${k * -0.35}s`, animationDuration: k === nth * PAIRS + pair && trip !== 'there' ? '1.3s' : undefined }}><Painted strip="babies" frame={k % 6} /></div></div>
        </div>
      ))}
      <div className="river-pad absolute z-10">
        {right ? <Stones lines={ink} /> : asking ? (
          <div dir="rtl" className="flex h-full w-full items-center justify-center gap-4">
            <button type="button" onClick={() => choose('ball')} className="tap pop flex h-32 w-32 flex-col items-center justify-center rounded-3xl bg-mint-400 text-xl font-extrabold text-white shadow-xl active:scale-95"><span aria-hidden className="text-5xl">🟢</span>עם הכדור</button>
            <button type="button" onClick={() => choose('free')} className="tap pop flex h-32 w-32 flex-col items-center justify-center rounded-3xl bg-sun-500 text-xl font-extrabold text-white shadow-xl active:scale-95"><span aria-hidden className="text-5xl">✏️</span>לבד</button>
          </div>
        ) : guided
          ? <PullPad key={`${step}-${way}`} ch={ch} faint={level === 3 || level === 4} onDone={traced} onTap={tapped} onPull={() => setHint('')} />
          : <FreePad key={step} ink={ink} setInk={draw} onLift={lift} onTap={tapped} />}
      </div>
      {trip && (
        <div ref={actor} className="valley-host pointer-events-none absolute z-[25]" style={{ transformOrigin: '50% 100%' }}>
          <div className="h-full w-full"><div className={`h-full w-full ${trip === 'there' ? 'baby-hop' : ''}`}><Guide id={hostOf(profile)} pose={trip === 'there' ? 'cheer' : 'jump'} /></div></div>
        </div>
      )}
      <div dir="rtl" className="river-title pointer-events-none absolute z-30 flex flex-col items-center text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <div>
            <h2 className="text-xl font-extrabold text-navy-800">{way === 'ball' ? 'כותבים עם הכדור' : way === 'free' ? 'כותבים לבד' : TITLE[level]}</h2>
            <p className="text-base font-bold text-navy-600">האות {nameText(l)} {l.anchor.e}</p>
          </div>
          <button type="button" onClick={() => { tapSound(); speak(speech); }} aria-label="שומעים שוב" className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white">🔊</button>
        </div>
      </div>
      <div dir="rtl" className="river-tools pointer-events-none absolute z-30 flex flex-col items-center gap-2">
        {hint && <div className="pop rounded-2xl bg-sky-50 px-4 py-2 text-lg font-bold text-navy-700 shadow-lg">💡 {hint}</div>}
        {!right && way === 'free' && (
          <div className="pointer-events-auto flex gap-2">
            <button type="button" aria-label="עזרה מהכדור" onClick={() => choose('ball')} className="tap h-14 w-14 rounded-2xl bg-white/90 text-2xl shadow-md">🟢</button>
            <button type="button" aria-label="מוחקים" disabled={!ink.length} onClick={() => { tapSound(); setInk([]); }} className="tap h-14 w-14 rounded-2xl bg-white/90 text-2xl shadow-md disabled:opacity-50">🧽</button>
            <button type="button" disabled={!ink.length} onClick={check} className="tap h-14 whitespace-nowrap rounded-2xl bg-mint-400 px-4 text-xl font-bold text-white shadow-md disabled:opacity-60">סיימתי ✓</button>
          </div>
        )}
      </div>
    </Valley>
  );
}
