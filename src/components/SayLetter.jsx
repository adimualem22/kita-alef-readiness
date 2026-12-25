import React, { useEffect, useRef, useState } from 'react';
import { letterByCh, strip } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { listen, recognitionSupported } from '../utils/speechRecognizer.js';
import { matchLetter } from '../utils/letterMatch.js';
import { emitCompanion } from '../utils/companion.js';
import { softTry, sparkle, tapSound } from '../utils/sfx.js';

export const BLOCKED = ['not-allowed', 'service-not-allowed', 'unsupported', 'audio-capture', 'network', 'language-not-supported'];
export const WHY = {
  'not-allowed': 'צריך לאשר פעם אחת את המיקרופון: לוחצים על הסמל שליד הכתובת ← הרשאות ← מיקרופון ← אישור.',
  'service-not-allowed': 'הדפדפן לא מאפשר זיהוי דיבור כאן. כדאי לפתוח בכרום.',
  unsupported: 'בדפדפן הזה אין זיהוי דיבור. בכרום באנדרואיד זה עובד.',
  'audio-capture': 'המיקרופון תפוס או לא זמין.',
  network: 'זיהוי הדיבור צריך חיבור לאינטרנט.',
  'language-not-supported': 'זיהוי דיבור בעברית לא זמין בדפדפן הזה.',
};

// Asks the child to say a letter, listens by itself and reports the answer, so no adult is needed.
// teach: the letter's name may be said aloud as help (lessons); otherwise only "what is this letter?".
// onResult({ ok, tries, heard, blocked }) – ok:false after maxTries, so a child is never stuck.
export default function SayLetter({ ch, teach = true, maxTries = 4, intro, onResult }) {
  const { speak, stop } = useHebrewTTS();
  const [phase, setPhase] = useState('talk'); // talk | listen | right | later | blocked
  const [hint, setHint] = useState('');
  const [why, setWhy] = useState('');
  const l = letterByCh(ch);
  const alive = useRef(true);
  const rec = useRef(null);
  const tries = useRef(0);
  const heard = useRef(false);
  const turn = useRef(0); // only the newest talk/listen round may act

  // Never waits longer than 10s: some Android voices never report the end.
  const say = (text) => (getPrefs().autoRead ? Promise.race([speak(text), new Promise((r) => setTimeout(r, 10000))]) : Promise.resolve());

  const finish = (result, delay) => setTimeout(() => { if (alive.current) onResult(result); }, delay);

  const listenNow = () => {
    const my = (turn.current += 1);
    stop(); setPhase('listen');
    let settled = false;
    const guard = setTimeout(() => settle([]), 10000); // a recognizer that never answers must not leave the child waiting
    const settle = (alts, code) => {
      if (settled || !alive.current || my !== turn.current) return;
      settled = true; clearTimeout(guard);
      if (code && BLOCKED.includes(code)) { setWhy(WHY[code]); setPhase('blocked'); return; }
      judge(alts || []);
    };
    rec.current = listen({
      maxSeconds: 7,
      onInterim: (alts) => { if (matchLetter(alts, ch).ok) { settle(alts); rec.current?.stop(); } },
      onFinal: (alts) => settle(alts),
      onError: (code) => settle([], code),
      onEnd: () => settle([]),
    });
  };

  const talkThenListen = async (text) => {
    const my = (turn.current += 1);
    setPhase('talk');
    await say(text);
    if (alive.current && my === turn.current) listenNow();
  };

  const judge = async (alts) => {
    const spoke = alts.some(Boolean);
    if (spoke) heard.current = true;
    const r = matchLetter(alts, ch);
    tries.current += 1;
    if (r.ok) {
      setPhase('right'); setHint(''); sparkle(); emitCompanion('cheer');
      const my = (turn.current += 1);
      await say(teach ? `נָכוֹן! ${l.name}!` : 'יוֹפִי!');
      if (my === turn.current) finish({ ok: true, tries: tries.current, heard: true }, 500);
      return;
    }
    softTry(); emitCompanion('try');
    if (tries.current >= maxTries) {
      setPhase('later'); setHint('');
      const my = (turn.current += 1);
      await say(teach ? `זֹאת הָאוֹת ${l.name}. עוֹד נִפְגֹּשׁ אוֹתָהּ שׁוּב!` : 'תּוֹדָה! מַמְשִׁיכִים');
      if (my === turn.current) finish({ ok: false, tries: tries.current, heard: heard.current }, 500);
      return;
    }
    if (!spoke) { setHint('לא שמעתי. קצת יותר חזק!'); talkThenListen(`לֹא שָׁמַעְתִּי. ${teach ? `אִמְרוּ בְּקוֹל: ${l.name}` : 'אִמְרוּ בְּקוֹל, אֵיזוֹ אוֹת זֹאת?'}`); return; }
    if (!teach) { setHint('עוד פעם אחת, לאט'); talkThenListen('עוֹד פַּעַם אַחַת, לְאַט. אֵיזוֹ אוֹת זֹאת?'); return; }
    setHint(`כמעט! אומרים: ${strip(l.name)}`);
    talkThenListen(`כִּמְעַט! הַקְשִׁיבוּ: ${l.name}. עַכְשָׁו אַתֶּם!`);
  };

  useEffect(() => {
    alive.current = true;
    if (recognitionSupported()) talkThenListen(intro);
    else { setWhy(WHY.unsupported); setPhase('blocked'); say(intro); }
    return () => { alive.current = false; turn.current += 1; rec.current?.stop(); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (phase === 'right') return <div className="pop text-3xl font-extrabold text-amber-600">⭐ שמעתי! כל הכבוד! ⭐</div>;
  if (phase === 'later') return <div className="pop text-2xl font-extrabold text-navy-700">עוד ניפגש עם האות הזאת 💛</div>;
  if (phase === 'blocked') {
    return (
      <div className="flex w-full flex-col items-center gap-3">
        <div className="w-full rounded-2xl bg-sun-100 p-3 text-right text-sm font-bold text-navy-700">ℹ️ להורה: {why}</div>
        <div className="flex flex-wrap justify-center gap-2">
          {recognitionSupported() && <button type="button" onClick={() => { tapSound(); listenNow(); }} className="tap rounded-2xl bg-sun-500 px-6 py-3 text-lg font-bold text-white">🎤 מנסים שוב</button>}
          <button type="button" onClick={() => { tapSound(); onResult({ ok: false, blocked: true }); }} className="tap rounded-2xl bg-mint-400 px-8 py-3 text-lg font-bold text-white">אמרתי! ➜</button>
        </div>
      </div>
    );
  }
  const on = phase === 'listen';
  return (
    <div className="flex flex-col items-center gap-2">
      <button type="button" aria-label={on ? 'מקשיב' : 'לוחצים ואומרים'} onClick={() => { tapSound(); if (on) rec.current?.stop(); else listenNow(); }}
        className={`tap flex h-28 w-28 items-center justify-center rounded-full text-6xl shadow-xl transition active:scale-95 ${on ? 'glow bg-mint-400' : 'bg-sun-500'}`}><span aria-hidden>{on ? '👂' : '🎤'}</span></button>
      <div className="text-xl font-extrabold text-navy-800" aria-live="polite">{on ? 'אני מקשיב, אמרו עכשיו!' : hint || 'רגע, הקשיבו…'}</div>
      {on && hint && <div className="rounded-2xl bg-sky-50 px-4 py-1 text-lg font-bold text-navy-700">💡 {hint}</div>}
    </div>
  );
}
