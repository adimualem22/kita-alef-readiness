import React, { useEffect, useRef, useState } from 'react';
import { CALM_STORIES } from '../data/calmStories.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs, setPrefs } from '../utils/prefs.js';
import { emitCompanion } from '../utils/companion.js';
import { sparkle, tapSound } from '../utils/sfx.js';
import meadow from '../assets/dino/meadow.webp';
import Painted from './Painted.jsx';
import ScriptBox from './ScriptBox.jsx';
import Valley from './Valley.jsx';

const BREATHS = 4;
const IN = 4000; const OUT = 5000; // ms; breathing out is longer, which calms

// The volcano that calms down: the dinosaur wants something and cannot have it now, so he is upset and the volcano
// glows. The child breathes with him, the volcano cools with every breath, and the child chooses what he does instead.
// Nothing is judged: the breathing goes on by itself, and every choice is right.
export default function VolcanoGame({ onDone, onExit, onSkip }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const [n, setN] = useState(() => (getPrefs().calmStory || 0) % CALM_STORIES.length);
  const [phase, setPhase] = useState('want'); // want | breathe | choose | calm
  const [breath, setBreath] = useState(0);
  const [out, setOut] = useState(false);
  const [pick, setPick] = useState(null);
  const timer = useRef(0);
  const story = CALM_STORIES[n];
  const heat = phase === 'want' ? 1 : phase === 'breathe' ? 1 - breath / BREATHS : 0;
  const text = {
    want: `${story.say} הוּא כּוֹעֵס, וְהַר הַגַּעַשׁ רוֹעֵם. בּוֹאוּ נַעֲזֹר לוֹ לְהֵרָגַע!`,
    breathe: 'נוֹשְׁמִים יַחַד, לְאַט. שׁוֹאֲפִים, וְנוֹשְׁפִים.',
    choose: 'הַר הַגַּעַשׁ נִרְגַּע. מָה הַדִּינוֹזָאוּר יַעֲשֶׂה בֵּינְתַיִם?',
    calm: `${pick?.then || ''} גַּם כְּשֶׁלֹּא מְקַבְּלִים מִיָּד, אֶפְשָׁר לְהֵרָגַע.`,
  }[phase];

  useEffect(() => () => { clearTimeout(timer.current); stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { speakAuto(text); }, [phase, n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== 'breathe') return undefined;
    if (breath >= BREATHS) { sparkle(); setPhase('choose'); return undefined; }
    timer.current = setTimeout(() => { if (out) { setOut(false); setBreath(breath + 1); } else setOut(true); }, out ? OUT : IN);
    return () => clearTimeout(timer.current);
  }, [phase, breath, out]);

  const choose = (p) => { tapSound(); sparkle(); emitCompanion('cheer'); setPick(p); setPhase('calm'); setPrefs({ calmStory: (n + 1) % CALM_STORIES.length }); };
  const again = () => { tapSound(); setN((n + 1) % CALM_STORIES.length); setBreath(0); setOut(false); setPick(null); setPhase('want'); };

  return (
    <Valley picture={meadow} className="feed volcano" life={1 - 0.35 * heat} pose={phase === 'calm' ? 'cheer' : phase === 'want' ? 'listen' : 'idle'} data-phase={phase} data-testid="volcano"
      onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      <div className="volcano-hill absolute z-10" aria-hidden>
        <div className="volcano-glow absolute inset-0 transition-opacity duration-[2500ms]" style={{ opacity: heat * 0.85 }} />
        <div className={`absolute inset-0 ${heat > 0.7 ? 'volcano-rumble' : ''}`} style={{ filter: `saturate(${0.55 + heat * 0.7}) brightness(${1 - heat * 0.05})`, transition: 'filter 2.5s' }}><Painted strip="props" frame={0} /></div>
        {phase === 'breathe' && breath < BREATHS && <div className="volcano-air absolute flex items-center justify-center rounded-full bg-sky-100/80 text-2xl font-extrabold text-navy-800" style={{ transform: `scale(${out ? 0.55 : 1})`, transition: `transform ${out ? OUT : IN}ms ease-in-out`, animation: breath === 0 && !out ? `volcano-first ${IN}ms ease-in-out` : undefined }} />}
        {phase === 'breathe' && breath < BREATHS && <div className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold text-navy-800"><span dir="rtl" className="rounded-full bg-white/80 px-4 py-1">{out ? 'נושפים לאט…' : 'שואפים אוויר…'}</span></div>}
      </div>
      <div dir="rtl" className="volcano-title pointer-events-none absolute z-30 flex flex-col items-center gap-1 text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <h2 className="text-lg font-extrabold leading-tight text-navy-800">
            {phase === 'want' ? <>{story.title}<span className="block text-base font-bold text-navy-600">{story.why}</span></> : phase === 'breathe' ? 'נושמים יחד' : phase === 'choose' ? 'מה הוא יעשה בינתיים?' : 'הוא נרגע! 💚'}
          </h2>
          <button type="button" onClick={() => { tapSound(); speak(text); }} aria-label="שומעים שוב" className="tap pointer-events-auto shrink-0 rounded-full bg-sky-400 px-3 py-2 text-xl text-white">🔊</button>
        </div>
      </div>
      {(phase === 'want' || phase === 'calm') && (
        <div className="volcano-wish pop absolute z-[26] rounded-full bg-white/95 p-3 shadow-lg" aria-hidden><Painted strip={(pick?.pic || story.want)[0]} frame={(pick?.pic || story.want)[1]} /></div>
      )}
      {phase === 'breathe' && <div className="volcano-dots absolute z-30 flex justify-center gap-3" aria-hidden>{Array.from({ length: BREATHS }, (_, i) => <span key={i} className={`h-5 w-5 rounded-full ${i < breath ? 'bg-sky-400' : 'bg-white/70'}`} />)}</div>}
      {phase === 'choose' && (
        <div dir="rtl" className="volcano-picks absolute z-30 flex justify-center gap-3">
          {story.picks.map((p) => (
            <button key={p.label} type="button" onClick={() => choose(p)} aria-label={p.label} className="tap pop flex flex-col items-center rounded-3xl bg-white/95 p-2 shadow-lg active:scale-95">
              <span className="volcano-pic block"><Painted strip={p.pic[0]} frame={p.pic[1]} /></span>
              <span className="text-lg font-extrabold text-navy-800">{p.label}</span>
            </button>
          ))}
        </div>
      )}
      <div dir="rtl" className="sand-next absolute z-40 flex items-center justify-center gap-2">
        {phase === 'want' && <button type="button" onClick={() => { tapSound(); setPhase('breathe'); }} className="tap h-14 whitespace-nowrap rounded-2xl bg-mint-400 px-6 text-xl font-bold text-white shadow-lg">עוזרים לו ➜</button>}
        {phase === 'calm' && <>
          <button type="button" onClick={again} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-white/95 px-3 text-lg font-bold text-navy-700 shadow-lg">🌋 עוד סיפור</button>
          <button type="button" onClick={() => { tapSound(); stop(); onDone(); }} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-mint-400 px-4 text-xl font-bold text-white shadow-lg">סיימנו ➜</button>
        </>}
      </div>
    </Valley>
  );
}
