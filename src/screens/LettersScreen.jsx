import React, { useState } from 'react';
import { LETTER_GROUPS } from '../data/vocab.js';
import { useBack } from '../hooks/useBack.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { successChime, tapSound } from '../utils/sfx.js';
import LetterLesson from '../components/LetterLesson.jsx';
import WriteLesson, { WRITE_ROUNDS } from '../components/WriteLesson.jsx';
import PathStrip from '../components/PathStrip.jsx';

// Free letter practice: choose a small group, then say and find its letters, or write them. No score is kept.
export default function LettersScreen({ write = false, onClose }) {
  const Lesson = write ? WriteLesson : LetterLesson;
  const { stop } = useHebrewTTS();
  const [group, setGroup] = useState(null);
  const [step, setStep] = useState(0);
  const back = () => { stop(); if (group) { setGroup(null); setStep(0); } else onClose(); };
  useBack(true, back);
  return (
    <div className="child-zone fixed inset-0 z-40 flex flex-col bg-[#fff6ee]">
      <header className="flex items-center gap-3 border-b border-sun-200 bg-sun-100 px-3 py-2">
        <button type="button" onClick={back} className="tap rounded-xl bg-white px-3 py-2 text-sm font-bold text-navy-700 shadow">➜ חזרה</button>
        <h1 className="text-xl font-extrabold text-navy-800">{write ? 'כותבים אותיות' : 'מכירים אותיות'}</h1>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 overflow-y-auto px-4 py-4">
        {group ? (
          <>
            <PathStrip step={step} total={group.length * (write ? WRITE_ROUNDS : 2)} area="literacy" />
            <Lesson key={group[0]} onExit={back} letters={group} onStep={setStep} onDone={() => { successChime(); setGroup(null); setStep(0); }} />
          </>
        ) : (
          <div className="flex flex-col gap-3">
            {LETTER_GROUPS.map((g) => (
              <button key={g[0]} type="button" onClick={() => { tapSound(); setGroup(g); }} aria-label={`אותיות ${g.join(' ')}`}
                className="tap flex items-center justify-around rounded-3xl bg-white p-4 text-5xl font-extrabold text-navy-800 shadow-md active:scale-[0.98]">
                {g.map((c) => <span key={c}>{c}</span>)}
              </button>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
