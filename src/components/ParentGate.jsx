import React, { useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';

// Parent gate: simple math prompt (adult-level) or a 2-second press-and-hold.
export default function ParentGate({ children, onCancel, title = 'שער הורים' }) {
  const { gateOpen, unlockParent } = useApp();
  const [a, b] = useMemo(() => [13 + Math.floor(Math.random() * 8), 6 + Math.floor(Math.random() * 8)], []);
  const [val, setVal] = useState('');
  const [wrong, setWrong] = useState(false);
  const [hold, setHold] = useState(0);
  const timer = useRef(null);

  if (gateOpen) return children;

  const check = () => { if (Number(val) === a + b) unlockParent(); else { setWrong(true); setVal(''); } };
  const startHold = () => {
    const t0 = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / 2000);
      setHold(p);
      if (p >= 1) { clearInterval(timer.current); unlockParent(); }
    }, 50);
  };
  const endHold = () => { clearInterval(timer.current); setHold(0); };

  return (
    <div className="parent-theme mx-auto flex min-h-full max-w-md flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="text-5xl">🔒</div>
      <h2 className="text-2xl font-extrabold text-navy-800">{title}</h2>
      <p className="text-navy-600">אזור זה מיועד להורים. כדי להמשיך, פתרו את התרגיל:</p>
      <div className="text-3xl font-bold text-navy-800" dir="ltr">{a} + {b} = ?</div>
      <input inputMode="numeric" value={val} onChange={(e) => { setVal(e.target.value.replace(/\D/g, '')); setWrong(false); }}
        onKeyDown={(e) => e.key === 'Enter' && check()} aria-label="תשובה"
        className="w-40 rounded-xl border-2 border-navy-100 bg-white p-3 text-center text-2xl" />
      {wrong && <p className="text-amber-700">לא בדיוק, נסו שוב.</p>}
      <button type="button" onClick={check} className="tap rounded-xl bg-navy-700 px-8 py-3 text-lg font-bold text-white">כניסה</button>
      <div className="w-full border-t border-navy-100 pt-4">
        <p className="mb-2 text-sm text-navy-600">או לחצו והחזיקו במשך 2 שניות</p>
        <button type="button" onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
          className="tap relative w-full overflow-hidden rounded-xl bg-navy-100 py-3 font-bold text-navy-700" style={{ touchAction: 'none' }}>
          <span className="absolute inset-y-0 right-0 bg-sky-300/60" style={{ width: `${hold * 100}%` }} />
          <span className="relative">לחיצה ארוכה</span>
        </button>
      </div>
      {onCancel && <button type="button" onClick={onCancel} className="text-navy-600 underline">חזרה</button>}
    </div>
  );
}
