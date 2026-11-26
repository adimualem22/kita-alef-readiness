import React, { useEffect, useRef, useState } from 'react';
import { successChime, tapSound } from '../utils/sfx.js';

// Kid-friendly visual countdown (ring + sand colour), no numbers pressure: minutes shown softly.
export default function CountdownTimer({ seconds }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!running) return undefined;
    ref.current = setInterval(() => {
      setLeft((l) => {
        if (l <= 1) { clearInterval(ref.current); setRunning(false); successChime(); return 0; }
        return l - 1;
      });
    }, 1000);
    return () => clearInterval(ref.current);
  }, [running]);
  const R = 54; const C = 2 * Math.PI * R;
  const frac = left / seconds;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-4 shadow">
      <div className="relative h-36 w-36">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="#fde68a" strokeWidth="12" />
          <circle cx="60" cy="60" r={R} fill="none" stroke="#f59e0b" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - frac)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl">{left === 0 ? '🎉' : '⏳'}</span>
          <span className="text-xl font-bold text-navy-700" dir="ltr">{mm}:{ss}</span>
        </div>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => { tapSound(); if (left === 0) setLeft(seconds); setRunning(!running); }} className="tap rounded-xl bg-sun-500 px-6 py-2 text-lg font-bold text-white">{running ? '⏸ עצירה' : left === seconds ? '▶ מתחילים' : '▶ ממשיכים'}</button>
        <button type="button" onClick={() => { setRunning(false); setLeft(seconds); }} className="tap rounded-xl bg-slate-100 px-4 py-2 font-bold text-slate-600">↺</button>
      </div>
    </div>
  );
}
