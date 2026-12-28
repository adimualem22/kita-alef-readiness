import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { ROOM, ROUNDS } from '../data/roomRounds.js';
import { fillN, getCharacter } from '../data/characters.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';
import cave from '../assets/dino/cave.webp';
import Hero from './Hero.jsx';
import Painted from './Painted.jsx';
import ScriptBox from './ScriptBox.jsx';
import Valley from './Valley.jsx';

const STEP = 700; // the dinosaur's walk to a thing, as in .cave-move
const HOME = [50, 27];
const IDLE = 15000; // a child who does nothing hears the instruction again

// The child hears an instruction of 2–3 steps and carries it out by tapping, in order. The app checks by itself.
// The order is judged only after all the steps, so a wrong tap gives nothing away. After two misses the next
// place glows, so nobody is stuck. onDone([{ steps, score }]) – 1 alone, 0.5 after another try or hearing, 0 with glowing help.
const kept = {}; // the round where a break began, per version

export default function RoomGame({ version = 'A', onDone, onManual, onExit, onSkip }) {
  const { profile } = useApp();
  const { speak, stop } = useHebrewTTS();
  const rounds = ROUNDS[version] || ROUNDS.A;
  const animal = getCharacter(profile?.character);
  const [round, setRound] = useState(kept[version]?.round || 0);
  const [phase, setPhase] = useState('talk'); // talk | go | check | right
  const [taps, setTaps] = useState([]);
  const [help, setHelp] = useState(false);
  const [hint, setHint] = useState('');
  const alive = useRef(true);
  const turn = useRef(0); // only the newest talk may open the room for tapping
  const idle = useRef(0);
  const wait = useRef(0);
  const s = useRef({ misses: 0, repeats: 0, scores: kept[version]?.scores || [], taps: [] }).current;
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
      if (round + 1 >= rounds.length) { delete kept[version]; onDone(s.scores); return; }
      s.misses = 0; s.repeats = 0; setHelp(false); kept[version] = { round: round + 1, scores: s.scores }; setRound(round + 1); tell('', rounds[round + 1]);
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

  // The dinosaur and its prize are sized in pixels, so they follow the height of the cave.
  const stage = useRef(null);
  const [high, setHigh] = useState(0);
  useLayoutEffect(() => {
    const read = () => setHigh(stage.current?.offsetHeight || 0);
    read(); window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);

  // Where everything is after the taps so far: the dinosaur walks to the last thing, and a thing in hand is put on the next place.
  let at = HOME; let hand = null; const placed = {};
  taps.forEach((id) => {
    const t = ROOM[id];
    if (!t) return;
    at = t.to;
    if (t.carry) hand = id; else if (hand) { placed[hand] = id; hand = null; }
  });
  const [walk, setWalk] = useState({ on: false, left: false });
  const was = useRef(HOME);
  useEffect(() => {
    const [x, y] = was.current; was.current = at;
    if (x === at[0] && y === at[1]) return undefined;
    setWalk({ on: true, left: at[0] < x });
    const t = setTimeout(() => setWalk((w) => ({ ...w, on: false })), STEP);
    return () => clearTimeout(t);
  }, [at[0], at[1]]);

  const jumping = taps[taps.length - 1] === 'hero' || phase === 'right';
  const glow = help && phase === 'go' ? steps[taps.length] : null;
  const open = phase === 'go';
  const place = (x, y, size, z) => ({ left: `${x}%`, bottom: `${y}%`, width: `calc(var(--s) * ${size / 100})`, height: `calc(var(--s) * ${size / 100})`, zIndex: z });
  const side = at[0] > 50 ? -1 : 1; // the thing in hand is held on the free side
  const done = round + (phase === 'right' ? 1 : 0);
  const numbers = rounds.map((_, i) => String(i + 1));

  return (
    <Valley picture={cave} className="cave" pose={null} life={0.35 + (0.65 * done) / rounds.length} letters={numbers} lit={numbers.slice(0, done)} onExit={onExit} onSkip={onSkip}>
      <div ref={stage} data-testid="room" data-open={open} className="cave-stage absolute bottom-0 z-10">
        <div aria-hidden className="pointer-events-none absolute -translate-x-1/2" style={place(9, 32, 10, 60)}><div className={`h-full w-full ${phase === 'right' ? 'egg-glow' : ''}`}><Painted strip="things" frame={7} /></div></div>
        {Object.entries(ROOM).map(([id, t]) => {
          const base = ROOM[placed[id]];
          const held = hand === id;
          const pos = held ? place(at[0] + side * 11, at[1] + 1, t.s * 0.75, 100)
            : base ? place(base.x + base.put[0], base.y + base.put[1], t.s * 0.75, 101 - Math.round(base.y)) : place(t.x, t.y, t.s, 100 - Math.round(t.y));
          return (
            <React.Fragment key={id}>
              <button type="button" aria-label={t.name} onClick={() => tap(id)} className={`cave-move tap absolute -translate-x-1/2 ${base || held ? 'pointer-events-none' : ''}`} style={pos}>
                <div className={`h-full w-full ${glow === id ? 'egg-glow' : ''}`}><Painted strip="things" frame={t.f} /></div>
              </button>
              {t.front && Object.values(placed).includes(id) && <div aria-hidden className="basket-front pointer-events-none absolute -translate-x-1/2" style={place(t.x, t.y, t.s, 102 - Math.round(t.y))}><Painted strip="things" frame={t.f} /></div>}
            </React.Fragment>
          );
        })}
        <button type="button" aria-label={`ה${animal.name}`} onClick={() => tap('hero')} className="cave-move tap absolute -translate-x-1/2" style={place(at[0], at[1], 17, 100 - Math.round(at[1]))}>
          <div className={`h-full w-full ${glow === 'hero' ? 'egg-glow' : ''}`}>
            <Hero id={profile?.character} accessory={profile?.accessory} size={(high * 0.17) / 1.2} walking={walk.on} flip={walk.on && walk.left} mood={jumping ? 'cheer' : phase === 'talk' ? 'try' : 'idle'} />
          </div>
        </button>
      </div>
      <div dir="rtl" className="river-title pointer-events-none absolute z-30 flex flex-col items-center text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <h2 className="text-xl font-extrabold text-navy-800" aria-live="polite">{phase === 'right' ? '⭐ בדיוק! ⭐' : hint || (open || phase === 'check' ? 'עכשיו אתם! לפי הסדר' : '👂 מקשיבים טוב…')}</h2>
          <button type="button" aria-label="שומעים שוב" disabled={!open} onClick={() => { tapSound(); s.repeats += 1; tell(); }} className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white disabled:opacity-40">🔊</button>
        </div>
      </div>
      <button type="button" onClick={onManual} className="tap absolute bottom-3 left-3 z-40 rounded-xl bg-white/75 px-3 py-2 text-xs font-bold text-slate-600 shadow landscape:left-auto landscape:right-3">הורה: בחדר אמיתי</button>
    </Valley>
  );
}
