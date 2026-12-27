import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { COUNTABLES, COUNT_ALOUD } from '../data/counting.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';
import { useApp } from '../context/AppContext.jsx';
import meadow from '../assets/dino/meadow.webp';
import Painted, { countSrc, paintedSrc } from './Painted.jsx';
import Valley, { hostOf } from './Valley.jsx';
import ScriptBox from './ScriptBox.jsx';

const IDLE = 15000; // a child who does nothing hears what to do again, up to 3 times
const ready = (src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; });
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const wave = (k, seed) => { const v = Math.sin(k * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };

// Places n things in a w × h field: as many columns as give the biggest pictures, moved a little when scattered.
const place = (n, w, h, scatter) => {
  let best = { size: 0 };
  for (let cols = 2; cols <= 8; cols++) {
    const rows = Math.ceil(n / cols); const size = Math.min(w / cols, h / rows);
    if (size > best.size) best = { size, cols, rows };
  }
  const { cols, rows } = best; const cw = Math.min(w / cols, 130); const ch = Math.min(h / rows, 130);
  const size = Math.min(cw, ch) * 0.88;
  const left = (w - cw * cols) / 2; const top = (h - ch * rows) / 2;
  return Array.from({ length: n }, (_, k) => {
    const row = Math.floor(k / cols); const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
    const shift = ((cols - inRow) * cw) / 2;
    const free = scatter ? 1 : 0; // only the empty part of the cell is used, so pictures never cover each other
    return { size, x: left + shift + ((k % cols) + 0.5) * cw - size / 2 + wave(k, n) * (cw - size) * free, y: top + (row + 0.5) * ch - size / 2 + wave(k + 50, n) * (ch - size) * free };
  });
};

// Counting with the hungry dinosaur: every thing the child taps flies into the bowl (or the basket) and is counted
// aloud. In the last round the child counts alone. Then the child taps the stone with the right number. After a miss
// everything is counted again together; after two the right stone shows itself, so nobody is stuck.
// onItem({ auto, attempts }, index) for every question; onDone after the last one.
export default function FeedGame({ items, start = 0, onItem, onDone, onExit, onSkip }) {
  const { profile } = useApp();
  const { speak, stop } = useHebrewTTS();
  const [i, setI] = useState(start);
  const [phase, setPhase] = useState('arrive'); // arrive | count | ask | again | right | party
  const [taken, setTaken] = useState([]); // indexes, in the order they were tapped
  const [wrong, setWrong] = useState([]);
  const [shown, setShown] = useState(-1); // how many are counted so far, when counting again
  const [fly, setFly] = useState({});
  const [glow, setGlow] = useState(false);
  const item = items[i];
  const { emoji, n, layout } = item.count;
  const thing = COUNTABLES[emoji];
  const alone = i === items.length - 1;
  const numbers = useMemo(() => item.options.map((o) => Number(o.label)).sort((a, b) => a - b), [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const alive = useRef(true);
  const turn = useRef(0); // only the newest talk goes on
  const timers = useRef([]);
  const idle = useRef(0);
  const field = useRef(null); const bowl = useRef(null);
  const now = useRef({}); now.current = { onItem, onDone, phase, taken };
  const later = (fn, ms) => timers.current.push(setTimeout(() => { if (alive.current) fn(); }, ms));
  const say = (text, max = 9000) => Promise.race([speak(text), pause(max)]);

  const [box, setBox] = useState([0, 0]);
  useLayoutEffect(() => {
    const read = () => setBox([field.current?.offsetWidth || 0, field.current?.offsetHeight || 0]);
    read(); window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  // On an upright screen the things move up a little when the big number stones come.
  const asking = ['ask', 'again', 'right', 'party'].includes(phase);
  const tall = window.innerHeight > window.innerWidth;
  const room = asking && tall ? box[1] - window.innerHeight * 0.13 : box[1];
  const spots = useMemo(() => (box[0] ? place(n, box[0], room, layout === 'scatter') : []), [n, layout, box, room]);

  const task = `${thing.food ? `אֲנִי רָעֵב! שִׂימוּ לִי בַּקְּעָרָה אֶת כָּל ${thing.many}.` : `בּוֹאוּ נֶאֱסֹף לַסַּל אֶת כָּל ${thing.many}.`} ${alone ? 'הַפַּעַם אַתֶּם סוֹפְרִים לְבַד, בְּקוֹל.' : 'לוֹחֲצִים עַל כָּל אֶחָד, וְסוֹפְרִים יַחַד.'}`;
  const question = `${thing.ask} סָפַרְנוּ? לַחֲצוּ עַל הַמִּסְפָּר.`;
  const prompt = () => (now.current.phase === 'ask' ? question : now.current.taken.length ? 'יֵשׁ עוֹד! לוֹחֲצִים עַל מַה שֶּׁנִּשְׁאַר.' : task);
  const watch = (k = 0) => {
    clearTimeout(idle.current);
    if (k < 3) idle.current = setTimeout(() => { if (alive.current) { setGlow(true); talk(prompt(), k + 1); } }, IDLE);
  };
  const talk = async (text, k = 0) => {
    const my = (turn.current += 1);
    clearTimeout(idle.current);
    await say(text);
    if (alive.current && my === turn.current) watch(k);
  };

  const tap = (k, e) => {
    if (phase !== 'count' || taken.includes(k) || now.current.taken.includes(k)) return;
    tapSound(); setGlow(false);
    const a = e.currentTarget.getBoundingClientRect(); const b = bowl.current.getBoundingClientRect();
    setFly((f) => ({ ...f, [k]: [b.x + b.width / 2 - a.x - a.width / 2, b.y + b.height * 0.35 - a.y - a.height / 2] }));
    const list = [...now.current.taken, k];
    now.current.taken = list; setTaken(list);
    const my = (turn.current += 1);
    if (alone) stop();
    const heard = alone ? pause(900) : Promise.all([say(COUNT_ALOUD[list.length], 3000), pause(700)]);
    if (list.length < n) { watch(); return; }
    clearTimeout(idle.current);
    heard.then(() => { if (alive.current && my === turn.current) setPhase('ask'); });
  };

  const finish = async (misses, solved) => {
    const my = (turn.current += 1);
    clearTimeout(idle.current); setGlow(false); setPhase('right'); sparkle();
    now.current.onItem?.({ auto: !solved ? 0 : misses ? 0.5 : 1, attempts: misses + (solved ? 1 : 0) }, i);
    await Promise.all([say(`${solved ? 'נָכוֹן!' : ''} ${thing.total[n]}. ${thing.food ? 'אֵיזֶה טָעִים! תּוֹדָה!' : 'כָּל הַכָּבוֹד!'}`.trim()), pause(2800)]);
    if (!alive.current || my !== turn.current) return;
    if (i + 1 < items.length) { setTaken([]); setWrong([]); setFly({}); setShown(-1); setI(i + 1); setPhase('count'); return; }
    setPhase('party'); later(() => now.current.onDone(), 2400);
  };

  // After a miss: the things light up one by one while the dinosaur counts them.
  const again = async () => {
    const my = (turn.current += 1);
    const mine = () => alive.current && my === turn.current;
    clearTimeout(idle.current); setPhase('again'); setShown(0);
    await say('כִּמְעַט! בּוֹאוּ נִסְפֹּר שׁוּב יַחַד.');
    for (let k = 1; k <= n; k++) {
      if (!mine()) return;
      setShown(k);
      await Promise.all([say(COUNT_ALOUD[k], 2500), pause(520)]); // eslint-disable-line no-await-in-loop
    }
    await pause(500);
    if (mine()) { setShown(-1); setPhase('ask'); }
  };

  const answer = (v) => {
    if (phase !== 'ask' || wrong.includes(v)) return;
    tapSound(); stop();
    if (v === n) { finish(wrong.length, true); return; }
    softTry();
    const out = [...wrong, v];
    setWrong(out);
    if (out.length >= 2) finish(2, false); else again();
  };

  useEffect(() => {
    alive.current = true;
    Promise.race([Promise.all([meadow, ...paintedSrc(hostOf(profile)), ...countSrc].map(ready)), pause(5000)]).then(() => later(() => setPhase('count'), 1700));
    return () => { alive.current = false; turn.current += 1; timers.current.forEach(clearTimeout); clearTimeout(idle.current); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== 'count' && phase !== 'ask') return;
    if (getPrefs().autoRead) talk(phase === 'ask' ? question : task); else watch();
  }, [phase, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const won = phase === 'right' || phase === 'party';
  const done = i + (won ? 1 : 0);
  const rounds = items.map((_, k) => String(k + 1));
  const [strip, frame] = thing.pic;
  const title = phase === 'again' ? 'סופרים שוב ביחד' : won ? '⭐ כל הכבוד! ⭐' : phase === 'ask' ? 'כמה ספרנו?' : alone ? 'סופרים לבד, בקול!' : `סופרים את ${thing.title}`;
  const pile = Math.min(taken.length, 5);

  return (
    <Valley picture={meadow} className="feed" life={0.4 + (0.6 * done) / items.length} pose={phase === 'arrive' ? 'walk' : won ? 'cheer' : phase === 'count' ? 'idle' : 'listen'} arriving={phase === 'arrive'}
      letters={rounds} lit={rounds.slice(0, done)} data-phase={phase} onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      <div ref={field} className="feed-field absolute z-10">
        {phase !== 'arrive' && spots.map(({ x, y, size }, k) => {
          const gone = taken.includes(k);
          const lit = phase === 'again' && k < shown;
          return (
            <button key={`${item.id}-${k}`} type="button" aria-label={thing.label} data-taken={gone} disabled={gone || phase !== 'count'} onClick={(e) => tap(k, e)}
              className="stone-pop absolute transition-all duration-500" style={{ left: x, top: y, width: size, height: size, animationDelay: `${k * 30}ms` }}>
              <div className={`h-full w-full transition-opacity duration-300 ${glow && !gone ? 'egg-glow' : ''} ${lit && k === shown - 1 ? 'pop' : ''}`} style={{ opacity: gone && !lit ? 0.3 : 1 }}><Painted strip={strip} frame={frame} /></div>
              {fly[k] && <div className="feed-fly pointer-events-none absolute inset-0" style={{ '--dx': `${fly[k][0]}px`, '--dy': `${fly[k][1]}px` }}><Painted strip={strip} frame={frame} /></div>}
            </button>
          );
        })}
      </div>

      {phase !== 'arrive' && (
        <div ref={bowl} data-testid="bowl" className={`feed-bowl pointer-events-none absolute z-[24] transition-opacity duration-500 ${asking && !won && !tall ? 'opacity-0' : ''}`}>
          <Painted strip={thing.food ? 'counts' : 'things'} frame={thing.food ? 7 : 6} />
          {!(won && thing.food) && Array.from({ length: pile }, (_, k) => <div key={k} className="pop absolute h-[42%] w-[42%]" style={{ left: `${[29, 12, 46, 20, 38][k]}%`, top: `${[26, 22, 22, 8, 8][k]}%` }}><Painted strip={strip} frame={frame} /></div>)}
          <div className={`absolute inset-0 ${thing.food ? 'bowl-front' : 'basket-front'}`}><Painted strip={thing.food ? 'counts' : 'things'} frame={thing.food ? 7 : 6} /></div>
        </div>
      )}

      {(phase === 'ask' || phase === 'again') && (
        <div className="feed-stones absolute z-30 flex justify-center gap-1">
          {numbers.map((v, k) => (
            <button key={v} type="button" aria-label={`מספר ${v}`} disabled={phase !== 'ask' || wrong.includes(v)} onClick={() => answer(v)}
              className={`stone-pop relative min-w-0 max-w-[8rem] flex-1 transition-opacity duration-500`} style={{ aspectRatio: '4 / 3', opacity: wrong.includes(v) ? 0.35 : phase === 'again' ? 0.6 : 1 }}>
              <Painted strip="stones" frame={k * 2} />
              <span className="absolute inset-0 flex items-center justify-center pb-[8%] text-4xl font-extrabold text-[#3d2a14]" style={{ textShadow: '0 0 6px #fff, 0 0 6px #fff' }}>{v}</span>
            </button>
          ))}
        </div>
      )}
      {won && (
        <div className="pointer-events-none absolute inset-x-0 top-[42%] z-30 flex justify-center">
          <div className="pop flex items-center gap-2 rounded-3xl bg-white/90 px-6 py-3 shadow-xl"><span className="text-6xl font-extrabold text-[#d2541b]">{n}</span><div className="h-16 w-16"><Painted strip={strip} frame={frame} /></div></div>
        </div>
      )}

      <div dir="rtl" className="river-title pointer-events-none absolute z-30 flex flex-col items-center text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <h2 className="text-xl font-extrabold text-navy-800" aria-live="polite">{title}</h2>
          <button type="button" aria-label="שומעים שוב" disabled={phase !== 'count' && phase !== 'ask'} onClick={() => { tapSound(); talk(prompt()); }} className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white disabled:opacity-40">🔊</button>
        </div>
      </div>
    </Valley>
  );
}
