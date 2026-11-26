import React, { useEffect, useState } from 'react';
import { usePrefs } from '../hooks/useHebrewTTS.js';
import { setPrefs } from '../utils/prefs.js';

const isStandalone = () => window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export default function InstallBanner() {
  const prefs = usePrefs();
  const [, force] = useState(0);
  const [showManual, setShowManual] = useState(false);
  useEffect(() => { const h = () => force((x) => x + 1); window.addEventListener('install-available', h); return () => window.removeEventListener('install-available', h); }, []);
  if (isStandalone()) return null;
  const prompt = window.__installPrompt;
  const install = async () => { if (!prompt) return; prompt.prompt(); await prompt.userChoice.catch(() => {}); window.__installPrompt = null; force((x) => x + 1); };
  const manual = (
    <div className="mt-2 rounded-xl bg-white p-3 text-sm leading-relaxed text-navy-700">
      {isIOS()
        ? 'באייפון/אייפד: לחצו על כפתור השיתוף ⬆️ בסרגל של Safari ובחרו "הוספה למסך הבית".'
        : 'באנדרואיד (Chrome): לחצו על תפריט ⋮ בפינה העליונה ובחרו "התקנת אפליקציה" או "הוספה למסך הבית".'}
    </div>
  );
  if (prefs.installDismissed) {
    return (
      <div className="mb-3 text-sm">
        <button type="button" onClick={() => setShowManual(!showManual)} className="text-sky-700 underline">איך מתקינים כאפליקציה במסך הבית?</button>
        {showManual && manual}
      </div>
    );
  }
  return (
    <div className="mb-3 rounded-2xl border border-sky-200 bg-sky-50 p-3">
      <div className="flex items-center gap-2">
        <span className="text-2xl">📲</span>
        <span className="flex-1 font-bold text-navy-800">התקן כאפליקציה במסך הבית</span>
        <button type="button" aria-label="סגירה" onClick={() => setPrefs({ installDismissed: true })} className="tap px-2 text-xl text-slate-500">✕</button>
      </div>
      {prompt ? <button type="button" onClick={install} className="tap mt-2 rounded-xl bg-sky-500 px-5 py-2 font-bold text-white">התקנה</button> : manual}
    </div>
  );
}
