import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { letterByCh, letterSpeech, strip } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { saveLetter } from '../utils/letterProgress.js';
import { sparkle, successChime, tapSound } from '../utils/sfx.js';
import forest from '../assets/forest/forest.webp';
import lion from '../assets/forest/lion.webp';
import stones from '../assets/forest/stones.webp';
import card from '../assets/forest/card.webp';
import gate from '../assets/forest/gate.webp';
import bush from '../assets/forest/bush.webp';
import mushrooms from '../assets/forest/mushrooms.webp';
import Hero from './Hero.jsx';
import SayLetter from './SayLetter.jsx';
import ScriptBox from './ScriptBox.jsx';

const LEG = 150;        // distance between two letters, in % of the screen height
const LEG_MS = 2600;
const TILE = (1680 / 720) * 100; // width of one forest picture, same unit
const FRAME = { jump: 4, sit: 5, listen: 6, cheer: 7 }; // on the lion strip; 0–3 is the gallop
const ready = (src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; });
const vh = (n) => `calc(var(--vh) * ${n})`;

const LionFrame = ({ frame, className = '' }) => <div className={`h-full w-full ${className}`} style={{ backgroundImage: `url(${lion})`, backgroundSize: '800% 100%', backgroundPositionX: `${(frame / 7) * 100}%` }} />;

function Runner({ pose }) {
  const { profile } = useApp();
  const id = profile?.character || 'lion';
  if (id !== 'lion') return <Hero id={id} accessory={profile?.accessory} size="100%" walking={pose === 'run'} mood={pose === 'cheer' || pose === 'jump' ? 'cheer' : 'idle'} />;
  return <LionFrame frame={FRAME[pose] || 0} className={pose === 'run' ? 'gallop' : ''} />;
}

// Meeting letters as a run through the forest: the child's animal runs, stops at a card with a letter, the child
// says it, the card turns into a picture and the animal jumps on. After the last letter it leaves through the gate.
export default function ForestRun({ letters, start = 0, onStep, onDone, onExit, onSkip }) {
  const { speak, stop } = useHebrewTTS();
  const [i, setI] = useState(start);
  const [phase, setPhase] = useState('wait'); // wait | run | card | picture | gate
  const [jumping, setJumping] = useState(false);
  const timers = useRef([]);
  const alive = useRef(true);
  const later = (fn, ms) => timers.current.push(setTimeout(() => { if (alive.current) fn(); }, ms));
  const last = i >= letters.length;
  const l = last ? null : letterByCh(letters[i]);

  const runTo = (k, jump) => {
    setI(k); setPhase('run');
    if (k < letters.length) onStep?.(k);
    if (jump) { setJumping(true); later(() => setJumping(false), 1000); }
    later(() => {
      if (k < letters.length) { setPhase('card'); return; }
      setPhase('gate'); successChime();
      later(onDone, 1500);
    }, LEG_MS);
  };

  const answered = async (r) => {
    const ch = letters[i];
    if (!r.blocked) saveLetter(ch, { said: r.ok ? (r.tries === 1 ? 'alone' : 'help') : 'notyet' });
    setPhase('picture'); sparkle();
    const wait = new Promise((ok) => setTimeout(ok, 1500));
    if (getPrefs().autoRead) await Promise.race([speak(letterSpeech(letterByCh(ch))), new Promise((ok) => setTimeout(ok, 5000))]);
    await wait;
    if (alive.current) runTo(i + 1, true);
  };

  useEffect(() => {
    alive.current = true;
    // The forest starts to move once its pictures are here (or after 5 seconds on a slow connection).
    Promise.race([Promise.all([forest, lion, card, stones].map(ready)), new Promise((ok) => setTimeout(ok, 5000))]).then(() => later(() => { if (alive.current) runTo(start, false); }, 60));
    return () => { alive.current = false; timers.current.forEach(clearTimeout); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const camera = (phase === 'wait' ? start : i + 1) * LEG;
  const pose = jumping ? 'jump' : phase === 'run' || phase === 'gate' ? 'run' : phase === 'card' ? 'listen' : phase === 'picture' ? 'cheer' : 'sit';
  const tiles = Math.ceil(((letters.length + 1) * LEG + 260) / TILE) + 1;
  const thing = (src, at, h) => <img src={src} alt="" draggable="false" className="absolute max-w-none" style={{ left: `calc(${vh(at)} + var(--stop))`, bottom: vh(13), height: h }} />;

  return (
    <div className="forest fixed inset-0 z-50 select-none overflow-hidden bg-[#12302b]" data-phase={phase}>
      <div className="absolute inset-y-0 left-0" style={{ transform: `translate3d(calc(var(--vh) * ${-camera}), 0, 0)`, transition: phase === 'wait' ? 'none' : `transform ${LEG_MS}ms linear` }}>
        {Array.from({ length: tiles }).map((_, k) => (
          <img key={k} src={forest} alt="" draggable="false" className="absolute top-0 max-w-none" style={{ left: vh(k * TILE - 1), height: vh(100), width: vh(TILE + 0.3), transform: k % 2 ? 'scaleX(-1)' : undefined }} />
        ))}
        {Array.from({ length: tiles - 1 }).map((_, k) => <img key={k} src={k % 2 ? mushrooms : bush} alt="" draggable="false" className="absolute max-w-none -translate-x-1/2" style={{ left: vh((k + 1) * TILE), bottom: vh(20), height: 'calc(var(--u) * .75)' }} />)}
        {letters.map((ch, k) => (
          <React.Fragment key={ch}>
            {thing(stones, (k + 1) * LEG, 'calc(var(--u) * .72)')}
            {!(k < i || (k === i && phase !== 'run' && phase !== 'wait')) && (
              <div className="floaty absolute flex items-center justify-center bg-[length:100%_100%] font-extrabold text-[#4a2c17]" style={{ left: `calc(${vh((k + 1) * LEG)} + var(--stop))`, bottom: `calc(${vh(15)} + var(--u) * .95)`, width: 'calc(var(--u) * .95)', height: 'calc(var(--u) * .74)', fontSize: 'calc(var(--u) * .42)', backgroundImage: `url(${card})` }}>{ch}</div>
            )}
          </React.Fragment>
        ))}
        {thing(gate, (letters.length + 1) * LEG, 'calc(var(--u) * 1.75)')}
      </div>

      <div className={`absolute ${phase === 'gate' ? 'into-gate' : ''}`} style={{ left: 'var(--left)', bottom: vh(12), width: 'var(--u)', height: 'var(--u)' }}>
        <div className={`flex h-full w-full items-end ${jumping ? 'leap' : ''}`}><Runner pose={pose} /></div>
      </div>

      <div className="absolute inset-x-3 top-3 z-20 flex items-center justify-between">
        <button type="button" aria-label="חזרה להתחלה" onClick={() => { tapSound(); stop(); onExit(); }} className="tap flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-3xl shadow-lg">🏠</button>
        <div className="flex gap-2 rounded-2xl bg-black/35 px-3 py-2" aria-hidden>
          {letters.map((ch, k) => <span key={ch} className={`flex h-9 w-9 items-center justify-center rounded-full text-xl font-extrabold ${k < i || (k === i && phase === 'picture') ? 'pop bg-[#ffcf4d] text-[#4a2c17]' : 'bg-white/20 text-white/60'}`}>{ch}</span>)}
        </div>
      </div>

      {onSkip && <button type="button" onClick={() => { stop(); onSkip(); }} className="tap absolute bottom-3 right-3 z-20 rounded-xl bg-white/75 px-3 py-2 text-xs font-bold text-slate-600 shadow">דלגו</button>}

      {l && (phase === 'card' || phase === 'picture') && (
        <div dir="rtl" className="absolute inset-x-0 top-20 z-10 flex flex-col items-center gap-3 px-4 text-center landscape:top-[4.6rem] landscape:flex-row landscape:items-start landscape:justify-center landscape:pl-[26vw]">
          <div key={phase} className="pop flex aspect-[1.28] w-[min(21rem,86vw,42vh)] flex-col items-center justify-center bg-[length:100%_100%] pb-1 text-[#4a2c17] landscape:w-[min(21rem,62vh)]" style={{ backgroundImage: `url(${card})` }}>
            {phase === 'card' ? (
              <>
                <div className="text-[min(7.5rem,15vh)] font-extrabold leading-none landscape:text-[24vh]">{l.ch}</div>
                <h2 className="text-2xl font-extrabold">{strip(l.name)}</h2>
              </>
            ) : (
              <>
                <div className="text-[min(6.5rem,13vh)] leading-none landscape:text-[22vh]">{l.ch === 'א' ? <div className="h-[min(8rem,16vh)] w-[min(8rem,16vh)] landscape:h-[24vh] landscape:w-[24vh]"><LionFrame frame={FRAME.sit} /></div> : l.anchor.e}</div>
                <div className="text-3xl font-extrabold"><span className="text-[#d2541b]">{strip(l.anchor.n)[0]}</span>{strip(l.anchor.n).slice(1)}</div>
              </>
            )}
          </div>
          {phase === 'card' && (
            <div className="forest-ask max-w-[92vw] rounded-3xl bg-white/90 px-5 py-3 shadow-xl landscape:max-w-[38vw]">
              <ScriptBox />
              <SayLetter key={l.ch} ch={l.ch} intro={`${letterSpeech(l)}. אִמְרוּ אִתִּי: ${l.name}`} onResult={answered} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
