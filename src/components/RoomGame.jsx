import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { ROOM, ROUNDS } from '../data/roomRounds.js';
import { fillN, getCharacter } from '../data/characters.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';
import Hero from './Hero.jsx';
import ScriptBox from './ScriptBox.jsx';

const IDLE = 15000; // a child who does nothing hears the instruction again

// The child hears an instruction of 2–3 steps and carries it out by tapping, in order. The app checks by itself.
// The order is judged only after all the steps, so a wrong tap gives nothing away. After two misses the next
// place glows, so nobody is stuck. onDone([{ steps, score }]) – 1 alone, 0.5 after another try or hearing, 0 with glowing help.
export default function RoomGame({ version = 'A', onDone, onManual }) {
  const { profile } = useApp();
  const { speak, stop } = useHebrewTTS();
  const rounds = ROUNDS[version] || ROUNDS.A;
  const animal = getCharacter(profile?.character);
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('talk'); // talk | go | check | right
  const [taps, setTaps] = useState([]);
  const [help, setHelp] = useState(false);
  const [hint, setHint] = useState('');
  const alive = useRef(true);
  const turn = useRef(0); // only the newest talk may open the room for tapping
  const idle = useRef(0);
  const wait = useRef(0);
  const s = useRef({ misses: 0, repeats: 0, scores: [], taps: [] }).current;
  const { steps, n } = rounds[round];

  // The instruction itself is always spoken: listening is the exercise. Never waits longer than 15s for the voice.
  const tell = async (before = '', r = rounds[round]) => {
    const my = (turn.current += 1);
    clearTimeout(idle.current); clearTimeout(wait.current);
    s.taps = []; setTaps([]); setPhase('talk');
    await Promise.race([speak(`${before} ${fillN(r.n, animal)}`.trim()), new Promise((ok) => setTimeout(ok, 15000))]);
    if (!alive.current || my !== turn.current) return;
    setPhase('go'); watch();
  };
  const watch = () => {
    clearTimeout(idle.current);
    idle.current = setTimeout(() => { if (!alive.current) return; s.repeats += 1; if (s.repeats > 2) setHelp(true); tell(); }, IDLE);
  };

  const right = async () => {
    const my = (turn.current += 1);
    setPhase('right'); setHint(''); sparkle(); emitCompanion('cheer');
    s.scores.push({ steps: steps.length, score: help ? 0 : s.misses || s.repeats ? 0.5 : 1 });
    await Promise.race([speak('יוֹפִי! בְּדִיּוּק!'), new Promise((ok) => setTimeout(ok, 4000))]);
    wait.current = setTimeout(() => {
      if (!alive.current || my !== turn.current) return;
      if (round + 1 >= rounds.length) { onDone(s.scores); return; }
      s.misses = 0; s.repeats = 0; setHelp(false); setRound(round + 1); tell('', rounds[round + 1]);
    }, 900);
  };

  const tap = (id) => {
    if (phase !== 'go' || s.taps[s.taps.length - 1] === id) return; // a nervous double tap is one tap
    watch();
    if (help && id !== steps[s.taps.length]) { softTry(); return; }
    tapSound();
    s.taps = [...s.taps, id]; setTaps(s.taps);
    if (s.taps.length < steps.length) return;
    clearTimeout(idle.current); setPhase('check');
    const ok = steps.every((x, i) => x === s.taps[i]);
    wait.current = setTimeout(() => {
      if (!alive.current) return;
      if (ok) { right(); return; }
      s.misses += 1; softTry(); emitCompanion('try');
      if (s.misses >= 2) { setHelp(true); setHint('הנה עזרה: לוחצים על מה שמנצנץ ✨'); tell('הִנֵּה עֶזְרָה. לַחֲצוּ עַל מַה שֶּׁמְּנַצְנֵץ.'); return; }
      setHint('כמעט! מקשיבים עוד פעם'); tell('כִּמְעַט! נַקְשִׁיב עוֹד פַּעַם.');
    }, 1000);
  };

  useEffect(() => {
    alive.current = true; tell();
    return () => { alive.current = false; turn.current += 1; clearTimeout(idle.current); clearTimeout(wait.current); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Where everything is after the taps so far: the animal walks to the last thing, and a thing in hand is put on the next place.
  let at = 50; let hand = null; const placed = {};
  taps.forEach((id) => {
    const t = ROOM[id];
    if (!t) return;
    at = t.x;
    if (t.carry) hand = id; else if (hand) { placed[hand] = id; hand = null; }
  });
  const jumping = taps[taps.length - 1] === 'hero' || phase === 'right';
  const glow = help && phase === 'go' ? steps[taps.length] : null;
  const open = phase === 'go';

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <ScriptBox />
      <div className="flex gap-2" aria-hidden>{rounds.map((r, i) => <span key={r.n} className={`text-2xl ${i < round || (i === round && phase === 'right') ? '' : 'opacity-25'}`}>⭐</span>)}</div>
      <div className="text-xl font-extrabold text-navy-800" aria-live="polite">{phase === 'right' ? '⭐ בדיוק! ⭐' : hint || (open || phase === 'check' ? 'עכשיו אתם! לפי הסדר' : '👂 מקשיבים טוב…')}</div>
      <div data-testid="room" data-open={open} className={`relative h-[min(23rem,48vh)] w-full overflow-hidden rounded-[2rem] border-4 bg-gradient-to-b from-sky-100 from-55% to-amber-100 to-55% shadow-lg transition ${open ? 'border-mint-400' : 'border-sun-200'}`}>
        {Object.entries(ROOM).map(([id, t]) => {
          const spot = placed[id] ? ROOM[placed[id]] : t;
          const held = hand === id;
          return (
            <button key={id} type="button" aria-label={t.name} onClick={() => tap(id)}
              className={`tap absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl leading-none transition-all duration-700 ${placed[id] || held ? 'z-20 h-10 w-10 text-3xl' : 'h-[4.5rem] w-[4.5rem] text-6xl'} ${glow === id ? 'glow bg-white/70' : ''}`}
              style={held ? { left: `${t.x + (t.x > 50 ? -9 : 9)}%`, top: '54%' } : { left: `${spot.x}%`, top: `${placed[id] ? spot.y - 5 : spot.y}%` }}><span aria-hidden>{t.e}</span></button>
          );
        })}
        <button type="button" aria-label={`ה${animal.name}`} onClick={() => tap('hero')} style={{ left: `${at}%`, top: '50%' }}
          className={`tap absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-3xl transition-all duration-700 ${glow === 'hero' ? 'glow bg-white/70' : ''}`}>
          <Hero id={profile?.character} accessory={profile?.accessory} size={58} mood={jumping ? 'cheer' : 'idle'} />
        </button>
      </div>
      <button type="button" disabled={!open} onClick={() => { tapSound(); s.repeats += 1; tell(); }} className="tap rounded-full bg-sky-400 px-6 py-3 text-lg font-bold text-white shadow disabled:opacity-40">🔊 שומעים שוב</button>
      <button type="button" onClick={onManual} className="text-sm text-slate-500 underline">הורה: לעשות את זה בחדר אמיתי</button>
    </div>
  );
}
