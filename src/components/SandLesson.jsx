import React, { useEffect, useMemo, useRef, useState } from 'react';
import { letterByCh, letterName, letterSpeech, nameText } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { useOwnTouches } from '../hooks/useOwnTouches.js';
import { emitCompanion } from '../utils/companion.js';
import { NUMBER_SPEECH, NUMBER_TEXT } from '../utils/speechMatch.js';
import { SANDS, sandTray, swatch, TRAY } from '../utils/sandArt.js';
import { sandHush, sparkle, successChime, tapSound } from '../utils/sfx.js';
import river from '../assets/dino/river.webp';
import Painted from './Painted.jsx';
import ScriptBox from './ScriptBox.jsx';
import Valley from './Valley.jsx';

const ENOUGH = 0.88; // from here the last corners fill by themselves

// Kinetic sand: the child fills a big hollow letter or number with sand in any colours. A calm game: nothing can go wrong, sand
// never lands outside the letter, there is no clock, and the child decides when to go on.
// What the tray says about a letter, or about a number from 1 to 10.
const about = (ch) => {
  if (typeof ch === 'number') return { title: `המספר ${ch}`, plain: `המספר ${NUMBER_TEXT[ch]}`, spoken: `הַמִּסְפָּר ${NUMBER_SPEECH[ch]}`, praise: `${NUMBER_SPEECH[ch]}! ${NUMBER_SPEECH.slice(1, ch + 1).join(', ')}` };
  const l = letterByCh(ch);
  return { title: `האות ${nameText(l)} ${l.anchor.e}`, plain: `האות ${nameText(l)}`, spoken: `הָאוֹת ${letterName(l)}`, praise: letterSpeech(l) };
};

export default function SandLesson({ letters, start = 0, onStep, onDone, onExit, onSkip }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const [step, setStep] = useState(start < letters.length ? start : 0);
  const [round, setRound] = useState(0); // the same letter once more, in other colours
  const [color, setColor] = useState(SANDS[0].id);
  const [full, setFull] = useState(false);
  const board = useRef(null); const hollow = useRef(null); const sand = useRef(null); const tray = useRef(null);
  const fingers = useRef(new Map());
  const hush = useRef(0); const topping = useRef(false); const timer = useRef(0);
  const colorNow = useRef(color); colorNow.current = color;
  const first = useRef(true);
  const swatches = useMemo(() => Object.fromEntries(SANDS.map((s) => [s.id, swatch(s.id)])), []);
  const ch = letters[step];
  const it = about(ch);
  const how = `בּוֹאוּ נְמַלֵּא אֶת ${it.spoken} בְּחוֹל! בּוֹחֲרִים צֶבַע, וּמְמַלְּאִים עִם הָאֶצְבַּע.`;
  useOwnTouches(board);

  useEffect(() => {
    tray.current = sandTray(ch, hollow.current, sand.current);
    topping.current = false; setFull(false);
    return () => clearTimeout(timer.current);
  }, [step, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onStep?.(step); speakAuto(first.current ? how : `${it.spoken}. אֵיזֶה צֶבַע בּוֹחֲרִים?`); first.current = false; }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => stop, []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    if (tray.current.top(colorNow.current)) { timer.current = setTimeout(finish, 70); return; }
    setFull(true); successChime(); sparkle(); emitCompanion('cheer');
    speak(`אֵיזֶה יֹפִי! ${it.praise}!`);
  };
  const at = (e) => { const r = board.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 110, ((e.clientY - r.top) / r.height) * 110]; };
  const put = (from, to) => {
    const share = tray.current.put(from, to, color);
    if (Date.now() - hush.current > 130) { hush.current = Date.now(); sandHush(); }
    if (share >= ENOUGH && !topping.current) { topping.current = true; finish(); }
  };
  const down = (e) => {
    e.preventDefault();
    try { board.current.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    const p = at(e); fingers.current.set(e.pointerId, p); put(p, p);
  };
  const move = (e) => { const from = fingers.current.get(e.pointerId); if (!from) return; const p = at(e); fingers.current.set(e.pointerId, p); put(from, p); };
  const up = (e) => fingers.current.delete(e.pointerId);
  const next = () => { tapSound(); stop(); if (step + 1 >= letters.length) onDone(); else setStep(step + 1); };

  return (
    <Valley picture={river} className="sand" pose={full ? 'cheer' : 'listen'} letters={letters} lit={letters.slice(0, step + (full ? 1 : 0))}
      onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      <div className="sand-tray absolute z-10">
        <canvas ref={hollow} width={TRAY} height={TRAY} aria-hidden className="absolute inset-0 h-full w-full" />
        <canvas ref={sand} width={TRAY} height={TRAY} aria-hidden className={`sand-heap absolute inset-0 h-full w-full ${full ? 'sand-jiggle' : ''}`} />
        <div ref={board} role="img" aria-label={`מגש חול, ${it.plain}`} data-testid="sand-tray" data-letter={ch} data-full={full} className="absolute inset-0 select-none" style={{ touchAction: 'none' }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      </div>
      <div dir="rtl" className="sand-title pointer-events-none absolute z-30 flex flex-col items-center gap-1 text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <div>
            <h2 className="text-xl font-extrabold text-navy-800">{it.title}</h2>
            {typeof ch === 'number' && <div className="flex justify-center landscape:max-w-[7.5rem] landscape:flex-wrap" aria-hidden>{Array.from({ length: ch }, (_, i) => <span key={`${i}${full}`} className={`${ch > 5 ? 'h-[1.15rem] w-[1.15rem]' : 'h-6 w-6'} ${full ? 'pop' : 'opacity-40'}`} style={full ? { animationDelay: `${0.9 + i * 0.5}s` } : undefined}><Painted strip="counts" frame={ch % 2 ? 2 : 1} /></span>)}</div>}
          </div>
          <button type="button" onClick={() => { tapSound(); speak(how); }} aria-label="שומעים שוב" className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white">🔊</button>
        </div>
      </div>
      <div dir="rtl" className="sand-colors absolute z-30 flex flex-wrap items-center justify-center gap-2">
        {SANDS.map((s) => (
          <button key={s.id} type="button" aria-label={`חול ${s.name}`} aria-pressed={color === s.id} onClick={() => { tapSound(); setColor(s.id); speak(s.nameN); }}
            className={`sand-pile rounded-full border-4 shadow-lg transition ${color === s.id ? 'scale-110 border-white' : 'border-black/10'}`} style={{ backgroundImage: swatches[s.id], backgroundSize: s.rgb ? '80px' : undefined }} />
        ))}
      </div>
      {full && (
        <div dir="rtl" className="sand-next absolute z-40 flex items-center justify-center gap-2">
          <button type="button" aria-label="שוב, בצבעים אחרים" onClick={() => { tapSound(); setRound(round + 1); }} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-white/95 px-3 text-lg font-bold text-navy-700 shadow-lg">🌈 שוב</button>
          <button type="button" onClick={next} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-mint-400 px-4 text-xl font-bold text-white shadow-lg">ממשיכים ➜</button>
        </div>
      )}
    </Valley>
  );
}
