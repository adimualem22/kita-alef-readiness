import React, { useEffect, useMemo, useState } from 'react';
import { letterByCh, letterSound, letterSpeech, strip } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import EggNest, { babyOf } from './EggNest.jsx';
import Painted from './Painted.jsx';
import Valley from './Valley.jsx';
import ScriptBox from './ScriptBox.jsx';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

// Teaches a small group of letters: first meet each one and say its name so that its egg
// hatches (the app listens and moves on when it hears it), then find each one among its
// friends. Teaching only: nothing here is scored.
export default function LetterLesson({ letters, start = 0, onStep, onDone, onExit, onSkip }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const [step, setStep] = useState(start < letters.length * 2 ? start : 0);
  const [misses, setMisses] = useState(0);
  const [found, setFound] = useState(false);
  const quiz = useMemo(() => shuffle(letters).map((ch) => ({ ch, options: shuffle(letters) })), [letters]);
  const n = letters.length;
  const meeting = step < n;
  const ch = quiz[meeting ? 0 : step - n].ch;
  const l = letterByCh(ch);
  const speech = `אֵיפֹה הָאוֹת ${letterSpeech(l)}?`;

  useEffect(() => { if (!meeting) { onStep?.(step); speakAuto(speech); } }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const advance = () => {
    stop();
    if (step + 1 >= n * 2) { onDone(); return; }
    setMisses(0); setFound(false); setStep(step + 1);
  };
  const pick = (c) => {
    if (found) return;
    if (c === ch) { setFound(true); sparkle(); emitCompanion('cheer'); speak(`${letterSpeech(l)}!`); return; }
    setMisses(misses + 1); softTry(); emitCompanion('try');
    speak(`זֹאת ${letterSound(letterByCh(c))}. נְחַפֵּשׂ אֶת ${letterSpeech(l)}`);
  };

  if (meeting) return <EggNest letters={letters} start={step} onStep={onStep} onDone={() => setStep(n)} onExit={onExit} onSkip={onSkip} />;
  return (
    <Valley pose={found ? 'cheer' : 'listen'} letters={letters} lit={letters} onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })}>
      <div key={step} dir="rtl" className="absolute inset-x-0 top-20 z-30 flex flex-col items-center gap-3 px-3 text-center landscape:top-16 landscape:gap-2">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-5 py-2 shadow-lg">
          <h2 data-letter={ch} className="text-2xl font-extrabold text-navy-800">איפה האות של <span aria-label={strip(l.anchor.n)}>{l.anchor.e}</span>?</h2>
          <button type="button" aria-label="שומעים שוב" onClick={() => { tapSound(); speak(speech); }} className="tap flex h-12 w-12 items-center justify-center rounded-full bg-sky-400 text-2xl text-white">🔊</button>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-3 landscape:grid-cols-4">
          {quiz[step - n].options.map((c) => {
            const hit = c === ch && found;
            return (
              <button key={c} type="button" onClick={() => pick(c)} aria-label={`אות ${strip(letterByCh(c).name)}`} className="tap relative h-[min(20vh,11rem)] transition-opacity active:scale-95 landscape:h-[34vh]" style={{ aspectRatio: '320 / 411', opacity: found && !hit ? 0.45 : 1 }}>
                <div className={`h-full w-full ${c === ch && !found && misses >= 2 ? 'egg-glow' : ''}`}><Painted strip="egg" frame={hit ? 3 : 0} /></div>
                {hit
                  ? <><div className="baby-pop absolute inset-x-0 bottom-[18%] aspect-square"><Painted strip="babies" frame={babyOf(c)} /></div><div className="egg-front absolute inset-0"><Painted strip="egg" frame={3} /></div><span className="absolute inset-x-0 bottom-[6%] text-4xl font-extrabold leading-none text-[#5a3517]">{c}</span></>
                  : <span className="absolute inset-0 flex items-center justify-center pt-[8%] text-[min(11vh,6rem)] font-extrabold leading-none text-[#5a3517] landscape:text-[20vh]">{c}</span>}
              </button>
            );
          })}
        </div>
        {found && (
          <button type="button" onClick={() => { tapSound(); advance(); }} className="tap pop z-10 rounded-2xl bg-mint-400 landscape:fixed landscape:bottom-2 px-10 py-3 text-xl font-bold text-white shadow-lg active:scale-95">מצאנו! ממשיכים ➜</button>
        )}
      </div>
    </Valley>
  );
}
