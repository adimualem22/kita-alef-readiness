import React, { useEffect, useRef, useState } from 'react';
import { strip as plain } from '../data/vocab.js';
import { BEATS } from '../data/syllables.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { drumHit, softTry, sparkle, tapSound } from '../utils/sfx.js';
import { useApp } from '../context/AppContext.jsx';
import meadow from '../assets/dino/meadow.webp';
import Painted, { drumSrc, paintedSrc, WordPicture } from './Painted.jsx';
import Valley, { hostOf } from './Valley.jsx';
import ScriptBox from './ScriptBox.jsx';

const IDLE = 15000; // a child who does nothing hears the word again, up to 3 times
const REST = 2300;  // silence after the last beat means that the child has finished
const MANY = 7;     // more beats than any word has: no need to wait
const ready = (src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; });
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

// The dinosaur's drum: it says a word and the child beats once for every syllable. When the child rests, the beats
// are checked. After a miss the dinosaur drums the word slowly and the child tries again; after two it goes on.
// onItem({ auto, attempts }, index) for every word; onDone after the last one.
export default function DrumGame({ items, start = 0, onItem, onDone, onExit, onSkip }) {
  const { profile } = useApp();
  const { speak, stop } = useHebrewTTS();
  const [i, setI] = useState(start);
  const [phase, setPhase] = useState('arrive'); // arrive | drum | show | right | party
  const [beats, setBeats] = useState(0);
  const [hit, setHit] = useState(0); // grows with every beat, to play the drum's movement again
  const [glow, setGlow] = useState(false);
  const { word, syllables } = items[i];
  const label = plain(word.n);
  const parts = BEATS[label] || Array(syllables).fill('');
  const first = useRef(start); // the full instructions are given only once
  const alive = useRef(true);
  const turn = useRef(0); // only the newest talk goes on
  const count = useRef(0); const misses = useRef(0);
  const rest = useRef(0); const idle = useRef(0); const timers = useRef([]);
  const now = useRef({}); now.current = { onItem, onDone };
  const later = (fn, ms) => timers.current.push(setTimeout(() => { if (alive.current) fn(); }, ms));
  const say = (text, max = 9000) => Promise.race([speak(text), pause(max)]);

  const task = i === first.current ? `${word.n}. תּוֹפְפוּ עַל הַתֹּף, פַּעַם אַחַת לְכָל חֵלֶק שֶׁל הַמִּלָּה. ${word.n}.` : `${word.n}. עַכְשָׁו אַתֶּם מְתוֹפְפִים! ${word.n}.`;
  const watch = (k = 0) => {
    clearTimeout(idle.current);
    if (k < 3) idle.current = setTimeout(() => { if (alive.current) { setGlow(true); talk(task, k + 1); } }, IDLE);
  };
  const talk = async (text, k = 0) => {
    const my = (turn.current += 1);
    clearTimeout(idle.current);
    await say(text);
    if (alive.current && my === turn.current) watch(k);
  };
  const beat = (n) => { drumHit(); setBeats(n); setHit((h) => h + 1); };
  const clear = () => { count.current = 0; setBeats(0); clearTimeout(rest.current); };

  // The word beaten slowly by the dinosaur.
  const drumWord = async (my) => {
    clear(); await pause(350);
    for (let k = 0; k < syllables; k++) {
      if (!alive.current || my !== turn.current) return false;
      beat(k + 1);
      await Promise.all([say(parts[k], 2500), pause(750)]); // eslint-disable-line no-await-in-loop
    }
    return alive.current && my === turn.current;
  };

  const finish = async (solved) => {
    const my = (turn.current += 1);
    const mine = () => alive.current && my === turn.current;
    clearTimeout(idle.current); setGlow(false);
    now.current.onItem?.({ auto: !solved ? 0 : misses.current ? 0.5 : 1, attempts: misses.current + (solved ? 1 : 0) }, i);
    if (solved) { setPhase('right'); sparkle(); await Promise.all([say(`נָכוֹן! ${word.n}!`), pause(1500)]); } else {
      setPhase('show'); await say('עַכְשָׁו אֲנִי מְתוֹפֵף, וְאַתֶּם מַקְשִׁיבִים.');
      if (!(await drumWord(my))) return;
      setPhase('right'); await Promise.all([say(`${word.n}! כָּל הַכָּבוֹד שֶׁנִּסִּיתֶם!`), pause(1500)]);
    }
    if (!mine()) return;
    if (i + 1 < items.length) { clear(); misses.current = 0; setI(i + 1); setPhase('drum'); return; }
    setPhase('party'); later(() => now.current.onDone(), 2400);
  };

  const judge = async () => {
    if (count.current === syllables) { finish(true); return; }
    misses.current += 1; softTry();
    if (misses.current >= 2) { finish(false); return; }
    const my = (turn.current += 1);
    clearTimeout(idle.current); setPhase('show');
    await say('כִּמְעַט! הַקְשִׁיבוּ לַתֹּף שֶׁלִּי.');
    if (!(await drumWord(my))) return;
    await pause(700);
    if (!alive.current || my !== turn.current) return;
    clear(); setPhase('drum');
  };
  const latest = useRef(judge); latest.current = judge;

  const tap = () => {
    if (phase !== 'drum' || count.current >= MANY) return;
    if (!count.current) { turn.current += 1; stop(); setGlow(false); }
    clearTimeout(idle.current); clearTimeout(rest.current);
    count.current += 1; beat(count.current);
    rest.current = setTimeout(() => { if (alive.current) latest.current(); }, count.current >= MANY ? 500 : REST);
  };

  useEffect(() => {
    alive.current = true;
    Promise.race([Promise.all([meadow, ...paintedSrc(hostOf(profile)), ...drumSrc].map(ready)), pause(5000)]).then(() => later(() => setPhase('drum'), 1700));
    return () => { alive.current = false; turn.current += 1; timers.current.forEach(clearTimeout); clearTimeout(idle.current); clearTimeout(rest.current); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== 'drum') return;
    const text = misses.current ? `עַכְשָׁו אַתֶּם! ${word.n}.` : task;
    if (getPrefs().autoRead) talk(text); else watch();
  }, [phase, i]); // eslint-disable-line react-hooks/exhaustive-deps

  const won = phase === 'right' || phase === 'party';
  const done = i + (won ? 1 : 0);
  const rounds = items.map((_, k) => String(k + 1));
  const title = phase === 'show' ? 'מקשיבים לתוף' : won ? '⭐ כל הכבוד! ⭐' : `מתופפים: ${label}`;

  return (
    <Valley picture={meadow} className="feed drum" life={0.4 + (0.6 * done) / items.length} pose={phase === 'arrive' ? 'walk' : won ? 'cheer' : phase === 'show' ? 'idle' : 'listen'} arriving={phase === 'arrive'}
      letters={rounds} lit={rounds.slice(0, done)} data-phase={phase} onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      {phase !== 'arrive' && (
        <>
          <div className="drum-word pointer-events-none absolute z-20 flex items-center justify-center gap-3">
            <div key={label} className="drum-picture pop shrink-0"><WordPicture label={label} emoji={word.e} /></div>
            <div data-testid="beats" data-beats={beats} className="drum-beats flex items-center justify-center gap-2">
              {Array.from({ length: beats }, (_, k) => <span key={k} className={`pop h-9 w-9 rounded-full border-4 border-white shadow-lg ${won ? 'bg-mint-400' : 'bg-sun-400'}`} />)}
            </div>
          </div>
          <button type="button" aria-label="תוף" disabled={phase !== 'drum'} onPointerDown={tap} onKeyDown={(e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) tap(); }}
            className={`drum-skin tap absolute z-[24] touch-manipulation ${glow ? 'egg-glow' : ''}`}>
            <div key={hit} className={`h-full w-full ${hit ? 'drum-hit' : ''}`}><Painted strip="drums" frame={0} /></div>
          </button>
        </>
      )}
      <div dir="rtl" className="river-title pointer-events-none absolute z-30 flex flex-col items-center text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <h2 className="text-xl font-extrabold text-navy-800" aria-live="polite">{title}</h2>
          <button type="button" aria-label="שומעים שוב" disabled={phase !== 'drum'} onClick={() => { tapSound(); clear(); talk(task); }} className="tap pointer-events-auto rounded-full bg-sky-400 px-3 py-2 text-xl text-white disabled:opacity-40">🔊</button>
        </div>
      </div>
    </Valley>
  );
}
