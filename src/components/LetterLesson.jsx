import React, { useEffect, useMemo, useState } from 'react';
import { letterByCh, letterSpeech, strip } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import ForestRun from './ForestRun.jsx';
import ScriptBox from './ScriptBox.jsx';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

// Teaches a small group of letters: first meet each one and say its name on a run through
// the forest (the app listens and moves on when it hears it), then find each one among its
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
  const name = strip(l.name);
  const speech = `אֵיפֹה הָאוֹת ${l.name}?`;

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
    speak(`זֹאת הָאוֹת ${letterByCh(c).name}. נְחַפֵּשׂ אֶת הָאוֹת ${l.name}`);
  };

  if (meeting) return <ForestRun letters={letters} start={step} onStep={onStep} onDone={() => setStep(n)} onExit={onExit} onSkip={onSkip} />;
  return (
    <div key={step} className="flex flex-col items-center gap-5 text-center">
      <ScriptBox />
      <h2 className="text-3xl font-extrabold text-navy-800">איפה האות {name}?</h2>
      <button type="button" onClick={() => { tapSound(); speak(speech); }} className="tap rounded-full bg-sky-400 px-6 py-3 text-lg font-bold text-white">🔊 שומעים שוב</button>
      <div className="grid w-full max-w-xs grid-cols-2 gap-4">
        {quiz[step - n].options.map((c) => {
          const glow = c === ch && (found || misses >= 2);
          return (
            <button key={c} type="button" onClick={() => pick(c)} aria-label={`אות ${strip(letterByCh(c).name)}`}
              className={`tap flex h-32 items-center justify-center rounded-3xl border-4 text-7xl font-extrabold text-navy-800 shadow-md active:scale-95 ${glow ? 'pop border-mint-400 bg-mint-100' : 'border-transparent bg-white'} ${found && c !== ch ? 'opacity-40' : ''}`}>{c}</button>
          );
        })}
      </div>
      {found && (
        <button type="button" onClick={() => { tapSound(); advance(); }} className="tap pop rounded-2xl bg-mint-400 px-10 py-3 text-xl font-bold text-white shadow-md active:scale-95">{l.anchor.e} מצאנו! ממשיכים ➜</button>
      )}
    </div>
  );
}
