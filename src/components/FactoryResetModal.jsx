import React, { useMemo, useRef, useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { useApp } from '../context/AppContext.jsx';

// Parent-gated factory reset: solve a math prompt OR press-and-hold for 2 seconds.
// Clears all IndexedDB data; the Gemini key and voice preference (localStorage) are kept.
export default function FactoryResetModal({ onClose }) {
  const { resetAll } = useApp();
  const [a, b] = useMemo(() => [13 + Math.floor(Math.random() * 8), 6 + Math.floor(Math.random() * 8)], []);
  const [val, setVal] = useState('');
  const [wrong, setWrong] = useState(false);
  const [hold, setHold] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);

  useBack(true, () => { if (!busy) onClose(); }, 5);
  const run = async () => { if (busy) return; setBusy(true); await resetAll(); };
  const check = () => { if (Number(val) === a + b) run(); else { setWrong(true); setVal(''); } };
  const startHold = () => {
    const t0 = Date.now();
    timer.current = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / 2000);
      setHold(p);
      if (p >= 1) { clearInterval(timer.current); run(); }
    }, 50);
  };
  const endHold = () => { clearInterval(timer.current); setHold(0); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="איפוס מלא">
      <div className="parent-theme w-full max-w-sm rounded-3xl p-5 text-center shadow-xl">
        <div className="text-5xl">⚠️</div>
        <p className="my-3 text-lg font-bold leading-relaxed text-navy-800">פעולה זו תמחק את כל נתוני הבדיקה, התמונות וההיסטוריה ותחזיר למסך הפתיחה הראשוני. להמשיך?</p>
        <p className="mb-2 text-sm text-navy-600">אישור הורים: פתרו את התרגיל</p>
        <div className="mb-2 text-2xl font-bold text-navy-800" dir="ltr">{a} + {b} = ?</div>
        <input inputMode="numeric" value={val} onChange={(e) => { setVal(e.target.value.replace(/\D/g, '')); setWrong(false); }} onKeyDown={(e) => e.key === 'Enter' && check()}
          aria-label="תשובה" className="w-32 rounded-xl border-2 border-navy-100 bg-white p-2 text-center text-xl" />
        {wrong && <p className="mt-1 text-sm text-amber-700">לא בדיוק, נסו שוב.</p>}
        <button type="button" onClick={check} disabled={busy} className="tap mt-2 w-full rounded-xl bg-orange-500 py-3 text-lg font-bold text-white disabled:opacity-50">אישור ומחיקה</button>
        <p className="my-2 text-sm text-navy-600">או לחצו והחזיקו 2 שניות</p>
        <button type="button" onPointerDown={startHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold} disabled={busy}
          className="tap relative w-full overflow-hidden rounded-xl bg-navy-100 py-3 font-bold text-navy-700" style={{ touchAction: 'none' }}>
          <span className="absolute inset-y-0 right-0 bg-orange-300/70" style={{ width: `${hold * 100}%` }} />
          <span className="relative">לחיצה ארוכה למחיקה</span>
        </button>
        <button type="button" onClick={onClose} className="tap mt-3 w-full rounded-xl bg-white py-2 font-bold text-navy-700 shadow">ביטול</button>
        <p className="mt-2 text-xs text-navy-600">מפתח ה־API והעדפת הקול נשמרים.</p>
      </div>
    </div>
  );
}
