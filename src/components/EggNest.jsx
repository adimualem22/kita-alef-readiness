import React, { useEffect, useRef, useState } from 'react';
import { LETTERS, letterByCh, letterSound, letterSpeech, strip } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { onCompanion } from '../utils/companion.js';
import { saveLetter } from '../utils/letterProgress.js';
import { sparkle, successChime, tapSound } from '../utils/sfx.js';
import { useApp } from '../context/AppContext.jsx';
import Painted, { paintedSrc } from './Painted.jsx';
import Valley, { VALLEY_SRC, hostOf } from './Valley.jsx';
import SayLetter from './SayLetter.jsx';
import ScriptBox from './ScriptBox.jsx';

const s = (n) => `calc(var(--s) * ${n})`;
const EGG_RATIO = 320 / 411;
// Where the hatched babies settle: [distance from the middle, distance from the bottom, layer].
const SPOTS = [[0.165, 0.335, 4], [-0.165, 0.345, 4], [0.155, 0.075, 24], [0.035, 0.03, 26]];
export const babyOf = (ch) => Math.max(0, LETTERS.findIndex((x) => x.ch === ch)) % 6;
const ready = (src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; });

// Meeting letters as hatching eggs: an egg with a letter rises from the nest, the child says the letter, the egg
// cracks and a baby dinosaur comes out. With each baby the valley gets its colours back.
export default function EggNest({ letters, start = 0, onStep, onDone, onExit, onSkip }) {
  const { profile } = useApp();
  const { speak, stop } = useHebrewTTS();
  const [i, setI] = useState(start);
  const [phase, setPhase] = useState('arrive'); // arrive | rise | card | crack | open | settle | party
  const [wobble, setWobble] = useState(0);
  const timers = useRef([]);
  const alive = useRef(true);
  const later = (fn, ms) => timers.current.push(setTimeout(() => { if (alive.current) fn(); }, ms));
  const l = letterByCh(letters[Math.min(i, letters.length - 1)]);
  const n = letters.length;

  const rise = (k) => { setI(k); onStep?.(k); setPhase('rise'); later(() => setPhase('card'), 900); };

  const answered = async (r) => {
    const ch = letters[i];
    if (!r.blocked) saveLetter(ch, { said: r.ok ? (r.tries === 1 ? 'alone' : 'help') : 'notyet' });
    setPhase('crack'); tapSound();
    await new Promise((ok) => setTimeout(ok, 1000));
    if (!alive.current) return;
    setPhase('open'); sparkle();
    const wait = new Promise((ok) => setTimeout(ok, 2000));
    if (getPrefs().autoRead) await Promise.race([speak(letterSpeech(letterByCh(ch))), new Promise((ok) => setTimeout(ok, 5000))]);
    await wait;
    if (!alive.current) return;
    setPhase('settle');
    later(() => {
      if (i + 1 < n) { rise(i + 1); return; }
      setPhase('party'); successChime(); later(onDone, 2400);
    }, 900);
  };

  useEffect(() => {
    alive.current = true;
    // The guide walks in once the pictures are here (or after 5 seconds on a slow connection).
    Promise.race([Promise.all([VALLEY_SRC, ...paintedSrc(hostOf(profile))].map(ready)), new Promise((ok) => setTimeout(ok, 5000))]).then(() => later(() => rise(start), 1700));
    const off = onCompanion((kind) => { if (kind === 'try') setWobble((w) => w + 1); });
    return () => { alive.current = false; timers.current.forEach(clearTimeout); off(); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hatched = (k) => k < i || (k === i && ['open', 'settle', 'party'].includes(phase));
  const settled = (k) => k < i || (k === i && ['settle', 'party'].includes(phase));
  const count = letters.filter((_, k) => hatched(k)).length;
  const pose = phase === 'arrive' ? 'walk' : phase === 'card' || phase === 'rise' ? 'listen' : phase === 'crack' ? 'idle' : 'cheer';

  return (
    <Valley life={count / n} rim pose={pose} arriving={phase === 'arrive'} letters={letters} lit={letters.filter((_, k) => hatched(k))} data-phase={phase}
      onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      {letters.map((ch, k) => {
        if (k < i) return null;
        const up = k === i && phase !== 'arrive';
        if (up && (phase === 'settle' || phase === 'party')) return null;
        const size = up ? 0.3 : 0.094;
        const x = up ? 0 : ((n - 1) / 2 - k) * 0.047 + 0.002; // the first letter lies on the right
        const frame = k === i ? (phase === 'crack' ? 1 : phase === 'open' ? 3 : 0) : 0;
        return (
          <div key={ch} className="absolute transition-all duration-700 ease-out" style={{ zIndex: up ? 20 : 4, height: s(size), width: s(size * EGG_RATIO), left: `calc(50% + ${s(x - (size * EGG_RATIO) / 2)})`, bottom: up ? 'var(--up)' : s(k % 2 ? 0.236 : 0.245) }}>
            <div key={up ? `${phase}-${wobble}` : 'nest'} className={`relative h-full w-full ${up && phase === 'crack' ? 'egg-shake' : up && wobble && phase === 'card' ? 'egg-wobble' : up && phase === 'card' ? 'breathe' : ''}`}>
              <Painted strip="egg" frame={frame} className={phase === 'crack' && up ? 'egg-crack' : ''} />
              {frame !== 3 && <span className="absolute inset-0 flex items-center justify-center pt-[8%] font-extrabold text-[#5a3517]" style={{ fontSize: s(size * 0.55), lineHeight: 1 }}>{ch}</span>}
            </div>
          </div>
        );
      })}

      {letters.map((ch, k) => {
        if (!hatched(k)) return null;
        const [x, y, z] = SPOTS[k % SPOTS.length];
        const down = settled(k);
        const w = down ? 0.115 : 0.25;
        return (
          <div key={ch} className="absolute transition-all duration-[900ms] ease-in-out" style={{ zIndex: down ? z : 21, width: s(w), height: s(w), left: `calc(50% + ${s((down ? x : 0) - w / 2)})`, bottom: down ? s(y) : `calc(var(--up) + ${s(0.055)})` }}>
            <div className="baby-pop h-full w-full"><div className={`h-full w-full ${phase === 'party' ? 'baby-hop' : 'breathe'}`} style={{ animationDelay: `${k * -0.35}s` }}><Painted strip="babies" frame={babyOf(ch)} /></div></div>
          </div>
        );
      })}
      {phase === 'open' && (
        <div className="egg-front pointer-events-none absolute z-[22]" style={{ height: s(0.3), width: s(0.3 * EGG_RATIO), left: `calc(50% - ${s(0.15 * EGG_RATIO)})`, bottom: 'var(--up)' }}><Painted strip="egg" frame={3} /></div>
      )}

      {(phase === 'card' || phase === 'open') && (
        <div dir="rtl" className="valley-panel absolute z-30 flex justify-center text-center">
          {phase === 'card' ? (
            <div className="valley-ask rounded-3xl bg-white/90 px-5 py-3 shadow-xl">
              <h2 className="sr-only">{strip(l.name)}</h2>
              <ScriptBox />
              <SayLetter key={l.ch} ch={l.ch} intro={`${letterSpeech(l)}. אִמְרוּ אִתִּי: ${letterSound(l)}`} onResult={answered} />
            </div>
          ) : (
            <div className="pop flex items-center gap-3 self-start rounded-3xl bg-white/90 px-6 py-3 text-4xl font-extrabold text-navy-800 shadow-xl">
              <span className="text-6xl text-[#d2541b]">{l.ch}</span>
              <span><span className="text-[#d2541b]">{strip(l.anchor.n)[0]}</span>{strip(l.anchor.n).slice(1)}</span>
              <span className="text-5xl" aria-hidden>{l.anchor.e}</span>
            </div>
          )}
        </div>
      )}
    </Valley>
  );
}
