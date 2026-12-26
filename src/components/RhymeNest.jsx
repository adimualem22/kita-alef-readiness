import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';
import { useApp } from '../context/AppContext.jsx';
import Painted, { paintedSrc, WordPicture, wordSrc } from './Painted.jsx';
import Valley, { VALLEY_SRC, hostOf } from './Valley.jsx';
import ScriptBox from './ScriptBox.jsx';
import VoiceSay from './VoiceSay.jsx';

const s = (n) => `calc(var(--s) * ${n})`;
const IDLE = 15000; // a child who does nothing hears the question again, up to 3 times
// Where the hatched babies settle: [distance from the middle, distance from the bottom, layer].
const SPOTS = [[0.17, 0.09, 25], [0.085, 0.015, 27], [0.02, 0.095, 24]];
const ready = (src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; });
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const shuffled = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Rhymes with talking eggs: the dinosaur asks for a rhyme, every egg says its word, and the egg that rhymes hatches.
// An egg that does not rhyme goes back to sleep. After two misses the right egg hatches by itself, so nobody is stuck.
// onItem({ auto, attempts }, index) for every question; onDone after the last one.
export default function RhymeNest({ items, start = 0, onItem, onDone, onExit, onSkip }) {
  const { profile } = useApp();
  const { speak, stop, fallback } = useHebrewTTS();
  const [i, setI] = useState(start);
  const [phase, setPhase] = useState('arrive'); // arrive | ask | crack | open | say | settle | party
  const [asleep, setAsleep] = useState([]);
  const [talking, setTalking] = useState(-1);
  const [hint, setHint] = useState('');
  const item = items[i];
  const eggs = useMemo(() => shuffled(item.options), [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const answer = eggs.findIndex((o) => o.correct);
  const alive = useRef(true);
  const turn = useRef(0); // only the newest talk goes on
  const timers = useRef([]);
  const idle = useRef(0);
  const now = useRef({}); now.current = { item, eggs, asleep, fallback, onItem, onDone };
  const later = (fn, ms) => timers.current.push(setTimeout(() => { if (alive.current) fn(); }, ms));
  const say = (text, max = 8000) => Promise.race([speak(text), pause(max)]);

  const watch = (n = 0) => { clearTimeout(idle.current); if (n < 3) idle.current = setTimeout(() => { if (alive.current) talk('', n + 1); }, IDLE); };
  // The question, and then the word of every egg that is awake. With no Hebrew voice a parent reads it all from one line.
  const talk = async (before = '', n = 0) => {
    const my = (turn.current += 1);
    const mine = () => alive.current && my === turn.current;
    const { item: it, eggs: list, asleep: out } = now.current;
    clearTimeout(idle.current); setTalking(-1);
    const awake = list.map((o, k) => [o, k]).filter(([, k]) => !out.includes(k));
    const ask = `${before} ${it.speechText}`.trim();
    if (now.current.fallback) await say(`${ask} ${awake.map(([o]) => o.speechText).join(', ')}`);
    else {
      await say(ask);
      for (const [o, k] of awake) {
        if (!mine()) return;
        setTalking(k);
        await Promise.all([say(o.speechText, 4000), pause(700)]); // eslint-disable-line no-await-in-loop
      }
    }
    if (mine()) { setTalking(-1); watch(n); }
  };

  const hatch = async (misses, solved) => {
    const my = (turn.current += 1);
    const mine = () => alive.current && my === turn.current;
    clearTimeout(idle.current); setTalking(-1); setPhase('crack');
    now.current.onItem?.({ auto: !solved ? 0 : misses ? 0.5 : 1, attempts: misses + (solved ? 1 : 0) }, i);
    await pause(1000);
    if (!mine()) return;
    setPhase('open'); setHint(''); sparkle();
    const right = item.options.find((o) => o.correct);
    await Promise.all([getPrefs().autoRead && say(`${item.target.speechText}, ${right.speechText}. הֵן מִתְחָרְזוֹת!`), pause(2600)]);
    if (mine()) setPhase('say');
  };

  const settle = () => {
    stop(); setPhase('settle');
    later(() => {
      if (i + 1 < items.length) { setAsleep([]); setI(i + 1); setPhase('ask'); return; }
      setPhase('party'); later(() => now.current.onDone(), 2400);
    }, 900);
  };

  const pick = (k) => {
    if (phase !== 'ask' || asleep.includes(k)) return;
    tapSound(); stop();
    if (k === answer) { hatch(asleep.length, true); return; }
    softTry();
    const out = [...asleep, k];
    setAsleep(out); now.current.asleep = out;
    if (out.length >= 2) { hatch(2, false); return; }
    setHint('כמעט! מקשיבים לסוף של המילה');
    talk(`${eggs[k].speechText} לֹא מִתְחַרֵז. נַקְשִׁיב לַסּוֹף שֶׁל הַמִּלָּה.`);
  };

  useEffect(() => {
    alive.current = true;
    Promise.race([Promise.all([VALLEY_SRC, ...paintedSrc(hostOf(profile)), ...wordSrc].map(ready)), pause(5000)]).then(() => later(() => setPhase('ask'), 1700));
    return () => { alive.current = false; turn.current += 1; timers.current.forEach(clearTimeout); clearTimeout(idle.current); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== 'ask') return;
    if (getPrefs().autoRead) talk(); else watch();
  }, [phase, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const out = ['open', 'say', 'settle', 'party'].includes(phase);
  const done = i + (out ? 1 : 0);
  const numbers = items.map((_, k) => String(k + 1));
  const right = item.options.find((o) => o.correct);
  const spotOf = (k) => `calc(50% + var(--e) * ${(1 - k) * 1.02 - 0.5})`;

  return (
    <Valley life={done / items.length} rim className="rhyme" pose={phase === 'arrive' ? 'walk' : phase === 'ask' ? 'listen' : phase === 'crack' ? 'idle' : 'cheer'} arriving={phase === 'arrive'}
      letters={numbers} lit={numbers.slice(0, done)} data-phase={phase} onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      {['ask', 'crack', 'open'].includes(phase) && eggs.map((o, k) => {
        const mine = k === answer && phase !== 'ask';
        const gone = asleep.includes(k) || (phase !== 'ask' && !mine);
        const open = mine && phase === 'open';
        return (
          <button key={`${item.id}-${k}`} type="button" aria-label={o.label} disabled={phase !== 'ask' || asleep.includes(k)} onClick={() => pick(k)}
            className="rhyme-egg stone-pop absolute z-[20]" style={{ left: spotOf(k), bottom: s(0.27) }}>
            <div className="h-full w-full transition-all duration-700" style={gone ? { opacity: 0.4, transform: 'translateY(14%) scale(0.8)' } : undefined}>
              <div key={`${phase}-${talking === k}`} className={`relative h-full w-full ${mine && phase === 'crack' ? 'egg-shake' : talking === k ? 'egg-wobble' : gone ? '' : 'breathe'}`}>
                <Painted strip="egg" frame={open ? 3 : mine ? 1 : 0} className={mine && phase === 'crack' ? 'egg-crack' : ''} />
                {!open && <div className="absolute left-[17%] top-[27%] h-[51.4%] w-[66%]"><WordPicture label={o.label} emoji={o.emoji} /></div>}
              </div>
            </div>
          </button>
        );
      })}

      {Array.from({ length: done }, (_, k) => {
        const [x, y, z] = SPOTS[k % SPOTS.length];
        const down = k < i || phase === 'settle' || phase === 'party' || phase === 'say';
        const w = down ? 0.115 : 0.15;
        return (
          <div key={k} className="pointer-events-none absolute transition-all duration-[900ms] ease-in-out" style={{ zIndex: down ? z : 21, width: s(w), height: s(w), left: down ? `calc(50% + ${s(x - w / 2)})` : `calc(${spotOf(answer)} + var(--e) / 2 - ${s(w / 2)})`, bottom: s(down ? y : 0.31) }}>
            <div className="baby-pop h-full w-full"><div className={`h-full w-full ${phase === 'party' || k === i ? 'baby-hop' : 'breathe'}`} style={{ animationDelay: `${k * -0.35}s` }}><Painted strip="babies" frame={(k * 2 + 1) % 6} /></div></div>
          </div>
        );
      })}
      {phase === 'open' && <div className="rhyme-egg egg-front pointer-events-none absolute z-[22]" style={{ left: spotOf(answer), bottom: s(0.27) }}><Painted strip="egg" frame={3} /></div>}

      {['ask', 'crack', 'open'].includes(phase) && (
        <div dir="rtl" className="river-title pointer-events-none absolute z-30 flex flex-col items-center text-center">
          <ScriptBox />
          <div className="flex items-center gap-2 rounded-3xl bg-white/90 px-3 py-2 shadow-lg">
            <div className="rhyme-pic"><WordPicture label={item.target.label} emoji={item.target.emoji} /></div>
            {out ? (
              <>
                <h2 className="pop text-xl font-extrabold text-navy-800">{item.target.label} – {right.label}</h2>
                <div className="rhyme-pic pop"><WordPicture label={right.label} emoji={right.emoji} /></div>
              </>
            ) : (
              <>
                <div>
                  <h2 className="text-xl font-extrabold text-navy-800">{item.prompt}</h2>
                  {hint && <p className="text-base font-bold text-sky-700" aria-live="polite">{hint}</p>}
                </div>
                <button type="button" aria-label="שומעים שוב" onClick={() => { tapSound(); if (phase === 'ask') talk(); }} className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white">🔊</button>
              </>
            )}
          </div>
        </div>
      )}
      {phase === 'say' && (
        <div dir="rtl" className="rhyme-say absolute z-30 mx-auto max-w-sm">
          <VoiceSay word={right.label} wordN={right.speechText} itemId={item.id} onFinish={settle} />
        </div>
      )}
    </Valley>
  );
}
