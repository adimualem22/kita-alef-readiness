import React, { useEffect, useRef, useState } from 'react';
import { LETTERS } from '../data/vocab.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getPrefs } from '../utils/prefs.js';
import { listen } from '../utils/speechRecognizer.js';
import { followAlphabet } from '../utils/alphabetMatch.js';
import { emitCompanion } from '../utils/companion.js';
import { sparkle, tapSound } from '../utils/sfx.js';
import ScriptBox from './ScriptBox.jsx';
import { BLOCKED, WHY } from './SayLetter.jsx';

const FIRST_WAIT = 8000; // silence before the child starts
const PAUSE = 5000;      // silence after the last word heard

// The child says the alphabet and every letter that is heard lights up. No adult needed:
// when the child stops, the app asks what comes next, then says that letter and lets the child go on.
// onDone({ reached, missed, helped, heard }) – reached = how many letters were passed; onBlocked(why).
export default function AlphabetVoice({ start = 0, intro, onDone, onBlocked, onManual }) {
  const { speak, stop } = useHebrewTTS();
  const [phase, setPhase] = useState('talk'); // talk | listen | end
  const [pos, setPos] = useState(start);
  const [hint, setHint] = useState('');
  const alive = useRef(true);
  const rec = useRef(null);
  const turn = useRef(0);
  const timer = useRef(0);
  const s = useRef({ next: start, missed: [], helped: [], heard: false, stalls: 0 }).current;

  const commit = useRef(() => {}); // keeps what the current round has heard

  const say = (text) => (getPrefs().autoRead ? Promise.race([speak(text), new Promise((r) => setTimeout(r, 10000))]) : Promise.resolve());

  const end = async () => {
    const my = (turn.current += 1);
    commit.current();
    clearTimeout(timer.current); rec.current?.stop();
    setPhase('end'); setHint(''); sparkle(); emitCompanion('cheer');
    await say(s.next >= LETTERS.length && !s.helped.length ? 'כָּל הַכָּבוֹד! אֲמַרְתֶּם אֶת כָּל הָאָלֶף־בֵּית!' : 'יוֹפִי! כָּל הַכָּבוֹד!');
    setTimeout(() => { if (alive.current && my === turn.current) onDone({ reached: s.next, missed: s.missed, helped: s.helped, heard: s.heard }); }, 900);
  };

  const listenNow = () => {
    const my = (turn.current += 1);
    stop(); setPhase('listen');
    const from = s.next;
    let best = { next: from, missed: [] };
    let closed = false;
    commit.current = () => { commit.current = () => {}; s.next = best.next; s.missed = [...s.missed, ...best.missed]; };
    const mine = () => alive.current && my === turn.current && !closed;
    const close = (code) => {
      if (!mine()) return;
      closed = true; clearTimeout(timer.current);
      if (BLOCKED.includes(code)) { turn.current += 1; onBlocked(WHY[code]); return; }
      commit.current();
      if (s.next >= LETTERS.length) end();
      else if (s.next > from) { s.stalls = 0; setHint(''); listenNow(); } // the phone stopped listening mid-way: just go on
      else stalled();
    };
    // Some phones never report the end, so silence always closes the round.
    const wait = (ms) => { clearTimeout(timer.current); timer.current = setTimeout(() => { const r = rec.current; close(); r?.stop(); }, ms); };
    const hear = (alts) => {
      if (!mine()) return;
      if (alts.some(Boolean)) s.heard = true;
      const r = followAlphabet(alts, from, start);
      if (r.next > best.next || (r.next === best.next && r.missed.length < best.missed.length)) { best = r; setPos(r.next); }
      if (best.next >= LETTERS.length) { const x = rec.current; close(); x?.stop(); } else wait(PAUSE);
    };
    wait(FIRST_WAIT);
    rec.current = listen({ continuous: true, maxSeconds: 55, onHeard: hear, onFinal: hear, onError: (c) => { if (BLOCKED.includes(c)) close(c); }, onEnd: () => close() });
  };

  const talkThenListen = async (text) => {
    const my = (turn.current += 1);
    setPhase('talk');
    await say(text);
    if (alive.current && my === turn.current) listenNow();
  };

  const stalled = () => {
    s.stalls += 1;
    const next = LETTERS[s.next]; const prev = LETTERS[s.next - 1];
    if (s.stalls === 1) {
      setHint(prev ? `מה בא אחרי ${prev.ch}?` : 'מתחילים! מה האות הראשונה?');
      talkThenListen(prev ? `וּמָה בָּא אַחֲרֵי ${prev.name}?` : 'אֵיזוֹ אוֹת הִיא הָרִאשׁוֹנָה?');
      return;
    }
    if (s.helped.length >= (s.heard ? 4 : 1)) { end(); return; }
    s.helped = [...s.helped, next.ch]; s.next += 1; s.stalls = 0; setPos(s.next);
    if (s.next >= LETTERS.length) { end(); return; }
    setHint(`${next.ch}! ממשיכים…`);
    talkThenListen(prev ? `אַחֲרֵי ${prev.name} בָּאָה ${next.name}. תַּמְשִׁיכוּ!` : `מַתְחִילִים בְּ${next.name}. תַּמְשִׁיכוּ!`);
  };

  useEffect(() => {
    alive.current = true;
    talkThenListen(intro);
    return () => { alive.current = false; turn.current += 1; clearTimeout(timer.current); rec.current?.stop(); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const on = phase === 'listen';
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <ScriptBox />
      <div className="grid w-full grid-cols-6 gap-2">
        {LETTERS.map(({ ch }, i) => (
          <div key={ch} data-lit={i < pos} className={`flex h-12 items-center justify-center rounded-xl text-3xl font-extrabold shadow transition ${i < pos ? 'pop bg-sun-400 text-white' : 'bg-white text-navy-200'}`}>{i < pos ? ch : '•'}</div>
        ))}
      </div>
      {phase === 'end' ? <div className="pop text-3xl font-extrabold text-amber-600">⭐ כל הכבוד! ⭐</div> : (
        <>
          <button type="button" aria-label={on ? 'מקשיב' : 'לוחצים ואומרים'} onClick={() => { tapSound(); if (!on) listenNow(); }}
            className={`tap flex h-24 w-24 items-center justify-center rounded-full text-5xl shadow-xl ${on ? 'glow bg-mint-400' : 'bg-sun-500'}`}><span aria-hidden>{on ? '👂' : '🎤'}</span></button>
          <div className="text-xl font-extrabold text-navy-800" aria-live="polite">{hint || (on ? 'אני מקשיב, אמרו את האותיות!' : 'רגע, הקשיבו…')}</div>
          <button type="button" onClick={() => { tapSound(); end(); }} className="tap rounded-2xl bg-mint-400 px-8 py-3 text-lg font-bold text-white shadow-md">סיימתי ✓</button>
          <button type="button" onClick={onManual} className="text-sm text-slate-500 underline">הורה: לסמן ידנית במקום</button>
        </>
      )}
    </div>
  );
}
