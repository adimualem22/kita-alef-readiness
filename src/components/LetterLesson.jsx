import React, { useEffect, useMemo, useState } from 'react';
import { letterByCh, letterSpeech, strip } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';

const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

// Teaches a small group of letters: first meet each one (shape, name, a word that starts with it),
// then find each one among its friends. Teaching only: nothing here is scored.
export default function LetterLesson({ letters, onStep, onDone }) {
  const { speak, speakAuto, stop } = useHebrewTTS();
  const [step, setStep] = useState(0);
  const [misses, setMisses] = useState(0);
  const [found, setFound] = useState(false);
  const quiz = useMemo(() => shuffle(letters).map((ch) => ({ ch, options: shuffle(letters) })), [letters]);
  const n = letters.length;
  const meeting = step < n;
  const ch = meeting ? letters[step] : quiz[step - n].ch;
  const l = letterByCh(ch);
  const name = strip(l.name);
  const word = strip(l.anchor.n);
  const speech = meeting ? `${letterSpeech(l)}. אִמְרוּ אִתִּי: ${l.name}` : `אֵיפֹה הָאוֹת ${l.name}?`;

  useEffect(() => { onStep?.(step); speakAuto(speech); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (meeting) {
    return (
      <div key={ch} className="flex flex-col items-center gap-4 text-center">
        <button type="button" onClick={() => { tapSound(); speak(speech); }} aria-label={`האות ${name}, לחצו לשמוע`}
          className="tap pop flex h-52 w-52 items-center justify-center rounded-[2.5rem] border-8 border-sun-400 bg-white text-[9rem] font-extrabold leading-none text-navy-800 shadow-lg active:scale-95">{ch}</button>
        <h2 className="text-3xl font-extrabold text-navy-800">{name}</h2>
        <div className="flex items-center gap-3 rounded-3xl bg-white px-6 py-3 shadow">
          <span className="text-6xl">{l.anchor.e}</span>
          <span className="text-3xl font-extrabold text-navy-800"><span className="text-sun-500">{word[0]}</span>{word.slice(1)}</span>
        </div>
        <button type="button" onClick={() => { tapSound(); speak(speech); }} className="tap rounded-full bg-sky-400 px-6 py-3 text-lg font-bold text-white">🔊 שומעים שוב</button>
        <button type="button" onClick={() => { tapSound(); advance(); }} className="tap rounded-2xl bg-mint-400 px-10 py-3 text-xl font-bold text-white shadow-md active:scale-95">{step + 1 < n ? 'לאות הבאה ➜' : 'עכשיו מחפשים! 🔍'}</button>
      </div>
    );
  }
  return (
    <div key={step} className="flex flex-col items-center gap-5 text-center">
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
