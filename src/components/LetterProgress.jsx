import React from 'react';
import { LETTERS } from '../data/vocab.js';
import { usePrefs } from '../hooks/useHebrewTTS.js';

const TONE = { alone: 'bg-mint-200', help: 'bg-sun-200', notyet: 'bg-slate-200' };

// Parent view: what the child already says and writes alone, from solo play.
export default function LetterProgress() {
  const { letters = {} } = usePrefs();
  return (
    <section className="rounded-3xl bg-white p-4 shadow-soft">
      <h2 className="mb-1 text-xl font-extrabold text-navy-800">🔠 האותיות של הילד</h2>
      <p className="mb-3 text-sm text-navy-600">🎤 אומר · ✏️ כותב. ירוק: לבד. צהוב: עם עזרה. אפור: כדאי לתרגל. זיהוי הדיבור לא מושלם, אז אפור ב-🎤 יכול להיות גם טעות של הטלפון.</p>
      <div className="grid grid-cols-6 gap-2">
        {LETTERS.map(({ ch }) => (
          <div key={ch} className="overflow-hidden rounded-xl border border-navy-100 text-center">
            <div className="text-2xl font-extrabold text-navy-800">{ch}</div>
            <div className="grid grid-cols-2 text-xs">
              <span className={TONE[letters[ch]?.said] || 'opacity-30'}>🎤</span><span className={TONE[letters[ch]?.wrote] || 'opacity-30'}>✏️</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
