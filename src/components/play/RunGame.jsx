import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { CHARACTERS, getCharacter } from '../../data/characters.js';
import { sparkle, tapSound } from '../../utils/sfx.js';
import meadow from '../../assets/dino/meadow.webp';
import { bobOf, DINOS, Guide } from '../Painted.jsx';
import { hostOf } from '../Valley.jsx';
import PlayStage from './PlayStage.jsx';
import { useRounds } from './useRounds.js';

const RUNS = [6000, 7500, 9000, 8000]; // how long the light is green; in the last round everybody runs
const SLOW = 2600; // the yellow light: stopping never comes as a surprise
const WAIT = 5000; // with no tap at the red light the dinosaur stops by itself
const HALF = 4000; // breathing in, and breathing out
const BREATHS = 2;
const TILE = 900 / 1470; // width of the picture, for a height of 1
const SPEED = { run: 0.42, slow: 0.13, red: 0.05 }; // picture heights in a second
const LIGHT = { ready: 'green', run: 'green', slow: 'yellow', red: 'red', breathe: 'red' };
let kept = null; // who ran last, so a break returns to the same runner

// The meadow that runs past. Every second picture is mirrored, so there is no seam. Its speed changes softly.
function Ground({ speed }) {
  const box = useRef(null); const goal = useRef(0); goal.current = speed;
  useEffect(() => {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0.35 : 1;
    let raf; let before = 0; let v = 0; let at = 0;
    const tick = (t) => {
      const dt = Math.min(0.05, before ? (t - before) / 1000 : 0); before = t;
      v += (goal.current * calm - v) * Math.min(1, dt * 3);
      at = (at + v * dt) % (TILE * 2);
      if (box.current) box.current.style.transform = `translate3d(${-at * box.current.offsetHeight}px, 0, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div ref={box} className="run-ground absolute bottom-0 left-0 flex" aria-hidden>{[0, 1, 2, 3, 4, 5].map((i) => <img key={i} src={meadow} alt="" draggable="false" className="h-full max-w-none flex-none" style={i % 2 ? { transform: 'scaleX(-1)' } : undefined} />)}</div>;
}

// Run and stop: a green light to run, a yellow one to slow down, and at the red one the dinosaur stops and breathes.
// The child picks who runs, all seven can. A late tap costs nothing: the dinosaur then stops by itself.
export default function RunGame(props) {
  const { profile } = useApp();
  const g = useRounds({ ...props, total: RUNS.length });
  const [who, setWho] = useState((props.start && kept) || hostOf(profile));
  const [phase, setPhase] = useState('ready'); // ready | run | slow | red | breathe
  const [half, setHalf] = useState(0); // half breaths that are over
  const [fast, setFast] = useState(0); // counts the taps for more speed; 0 when the wind is over
  const all = g.last;
  const runner = getCharacter(who);
  const choose = (id) => { tapSound(); kept = id; setWho(id); g.speak(getCharacter(id).nameN); };

  const SAY = {
    ready: all ? 'עַכְשָׁו כָּל הַדִּינוֹזָאוּרִים רָצִים בְּיַחַד! לוֹחֲצִים עַל הַכַּפְתּוֹר הַיָּרֹק.' : g.step ? 'מִי רָץ עַכְשָׁו? בּוֹחֲרִים דִּינוֹזָאוּר, וְלוֹחֲצִים עַל הַכַּפְתּוֹר הַיָּרֹק.' : 'בְּאוֹר יָרֹק רָצִים, וּבְאוֹר אָדֹם עוֹצְרִים וְנוֹשְׁמִים. בּוֹחֲרִים מִי רָץ, וְלוֹחֲצִים עַל הַכַּפְתּוֹר הַיָּרֹק.',
    run: 'אוֹר יָרֹק! רָצִים!',
    slow: 'אוֹר צָהֹב. עוֹד מְעַט עוֹצְרִים. לְאַט, לְאַט.',
    red: 'אוֹר אָדֹם. עוֹצְרִים!',
    breathe: 'נוֹשְׁמִים בְּיַחַד. פְּנִימָה, וְהַחוּצָה לְאַט.',
  };
  const TITLE = { ready: all ? 'עכשיו כולם רצים ביחד!' : 'מי רץ עכשיו?', run: 'אור ירוק – רצים!', slow: 'אור צהוב – לאט, לאט', red: 'אור אדום – עוצרים!', breathe: 'נושמים ביחד' };
  const end = g.last ? 'רַצְנוּ, עָצַרְנוּ וְנָשַׁמְנוּ. כָּל הַדִּינוֹזָאוּרִים שְׂמֵחִים!' : 'עָצַרְנוּ וְנָשַׁמְנוּ. אֵיזֶה גּוּף רָגוּעַ!';

  useEffect(() => { setPhase('ready'); setHalf(0); setFast(0); }, [g.step, g.turn]);
  useEffect(() => {
    if (g.solved) return undefined;
    if (phase !== 'breathe') g.speakAuto(SAY[phase]);
    const next = { run: ['slow', RUNS[g.step]], slow: ['red', SLOW], red: ['breathe', WAIT] }[phase];
    if (!next) return undefined;
    const t = setTimeout(() => setPhase(next[0]), next[1]);
    return () => clearTimeout(t);
  }, [phase, g.step, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== 'breathe' || g.solved) return undefined;
    if (half >= BREATHS * 2) { g.solve(end); return undefined; }
    g.speakAuto(half % 2 ? 'וְהַחוּצָה, לְאַט.' : half ? 'וְעוֹד פַּעַם, פְּנִימָה.' : 'עָצַרְנוּ. נוֹשְׁמִים פְּנִימָה.');
    const t = setTimeout(() => setHalf(half + 1), HALF);
    return () => clearTimeout(t);
  }, [phase, half]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!fast) return undefined; const t = setTimeout(() => setFast(0), 1300); return () => clearTimeout(t); }, [fast]);

  const moving = phase === 'run' || phase === 'slow' || phase === 'red';
  const wind = phase === 'run' && fast > 0;
  const press = () => {
    tapSound();
    if (phase === 'ready') setPhase('run');
    else if (phase === 'run') { setFast(fast + 1); sparkle(); }
    else if (phase === 'red') setPhase('breathe');
  };
  const [label, color] = { ready: ['🏃 רצים!', 'bg-[#1f9d55] glow'], run: ['💨 עוד יותר מהר!', 'bg-sky-500'], slow: ['לאט, לאט…', 'bg-[#d99a00]'], red: ['✋ עוצרים', 'bg-[#e5533d] glow'] }[phase] || [];
  const pose = g.solved ? 'cheer' : moving ? 'walk' : phase === 'breathe' ? 'idle' : 'listen';
  const pack = all ? [...DINOS.filter((id) => id !== who), who] : [who];
  const lamp = LIGHT[phase];

  return (
    <PlayStage id="run" picture={meadow} className="play-run" title={g.solved ? (g.last ? 'רצנו, עצרנו ונשמנו! 💚' : 'עצרנו ונשמנו 💚') : TITLE[phase]} say={g.solved ? end : SAY[phase]} {...props} pose={null}
      step={g.step} total={RUNS.length} solved={g.solved} last={g.last} onNext={g.next} onAgain={g.again} data-phase={phase} data-runner={all ? 'all' : who}
      scene={(
        <>
          <Ground speed={(SPEED[phase] || 0) * (wind ? 1.9 : 1)} />
          {!g.solved && label && <button type="button" dir="rtl" onClick={press} disabled={phase === 'slow'} className={`run-go tap absolute z-40 rounded-3xl text-2xl font-extrabold text-white shadow-xl ${color}`}>{label}</button>}
        </>
      )}>
      {phase === 'ready' && !all && (
        <div dir="rtl" className="run-pick absolute inset-x-0 top-0 flex flex-wrap justify-center">
          {CHARACTERS.map((c) => <button key={c.id} type="button" aria-label={c.name} aria-pressed={c.id === who} onClick={() => choose(c.id)} className={`tap run-card rounded-2xl bg-white/90 shadow ${c.id === who ? 'run-chosen' : ''}`}><Guide id={c.id} pose={c.id === who ? 'cheer' : 'idle'} /></button>)}
        </div>
      )}
      <div className={`run-light absolute flex flex-col items-center ${phase === 'ready' && !all ? 'invisible' : ''}`} role="img" aria-label={`רמזור ${{ green: 'ירוק', yellow: 'צהוב', red: 'אדום' }[lamp]}`}>
        {[['red', '✋'], ['yellow', '🐢'], ['green', '🏃']].map(([c, sign]) => <span key={c} className={`run-lamp run-${c} ${lamp === c ? 'run-on' : ''}`} aria-hidden>{lamp === c && <span style={c === 'green' ? { transform: 'scaleX(-1)' } : undefined}>{sign}</span>}</span>)}
      </div>
      {phase === 'breathe' && !g.solved && <div className="run-breath absolute flex items-center justify-center" aria-hidden><span className="run-air" style={{ transform: `scale(${half % 2 ? 0.55 : 1})`, transitionDuration: `${HALF}ms` }} /><b dir="rtl" className="relative text-2xl text-navy-800">{half % 2 ? 'והחוצה…' : 'פנימה…'}</b></div>}
      <div className={`run-pack absolute ${all ? 'run-all' : ''}`} role="img" aria-label={all ? 'כל הדינוזאורים' : runner.name}>
        {wind && <div key={fast} className="run-wind absolute" aria-hidden>{[12, 34, 55, 76].map((top, i) => <i key={top} style={{ top: `${top}%`, animationDelay: `${i * 0.12}s` }} />)}</div>}
        {pack.map((id, i) => (
          <div key={id} data-dino={id} className={`run-dino absolute ${wind ? 'run-lean' : ''}`} style={all ? { left: `${[0, 24, 48, 70, 10, 38, 64][i]}%`, bottom: `${i < 4 ? 46 : 0}%`, animationDelay: `${i * -0.13}s` } : undefined}>
            <div className={`h-full w-full ${moving ? bobOf(id) : g.solved ? 'baby-hop' : 'breathe'}`} style={{ animationDelay: `${i * -0.21}s`, animationDuration: phase === 'slow' || phase === 'red' ? '1.1s' : undefined }}><Guide id={id} pose={pose} /></div>
          </div>
        ))}
      </div>
    </PlayStage>
  );
}
