import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { useApp } from '../context/AppContext.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { RestButton, RestGate } from '../components/Rest.jsx';
import ScriptBox from '../components/ScriptBox.jsx';
import { PRACTICE_RATINGS } from '../data/practiceLabels.js';
import { successChime, sparkle, softTry, tapSound } from '../utils/sfx.js';
import { listen, recognitionSupported } from '../utils/speechRecognizer.js';
import {
  bestCounting, matchName, matchNumber, matchColor, COLORS, NUMBER_SPEECH as NS,
} from '../utils/speechMatch.js';

// "מדברים בקול": the child says things out loud (own name, counting 1–10, naming a number and a color).
// Right answer: warm praise. Not yet right: we show and say exactly where to fix, then invite another try.
// No fail screens, no red, no points lost. A parent can always confirm by ear when the phone mishears.

export const SPEAK_ACTIVITY = { id: 'speak-aloud', title: 'מדברים בקול', icon: '🎤', skill: 'counting', domain: 'cognitive' };

const PRAISE = ['יוֹפִי! כָּל הַכָּבוֹד!', 'מְצֻיָּן! אֵיזֶה יֹפִי!', 'נָכוֹן! כָּל הַכָּבוֹד!', 'וָואוּ, מַמָּשׁ יָפֶה!'];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

function buildSession(withName) {
  const [d1, d2] = shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const color = pick(COLORS);
  return [
    ...(withName ? [{ id: 'name', type: 'name' }] : []),
    { id: 'count', type: 'count', from: 1, to: 10 },
    { id: `digit-${d1}`, type: 'digit', n: d1 },
    { id: `digit-${d2}`, type: 'digit', n: d2 },
    { id: `color-${color.id}`, type: 'color', color },
  ];
}

function promptOf(item, name) {
  switch (item.type) {
    case 'name': return { speech: 'בּוֹאוּ נַגִּיד בְּקוֹל אֶת הַשֵּׁם! לַחֲצוּ עַל הַמִּיקְרוֹפוֹן וְאִמְרוּ: קוֹרְאִים לִי…', title: 'אומרים בקול: "קוראים לי…"' };
    case 'count': return { speech: 'עַכְשָׁו נִסְפֹּר בְּקוֹל מֵאַחַת עַד עֶשֶׂר. לַחֲצוּ עַל הַמִּיקְרוֹפוֹן וְהַתְחִילוּ: אַחַת, שְׁתַּיִם…', title: 'סופרים בקול מ-1 עד 10' };
    case 'digit': return { speech: 'אֵיזֶה מִסְפָּר זֶה? לַחֲצוּ עַל הַמִּיקְרוֹפוֹן וְאִמְרוּ אוֹתוֹ בְּקוֹל.', title: 'איזה מספר זה?' };
    case 'color': return { speech: 'אֵיזֶה צֶבַע זֶה? לַחֲצוּ עַל הַמִּיקְרוֹפוֹן וְאִמְרוּ בְּקוֹל.', title: 'איזה צבע זה?' };
    default: return { speech: '', title: name };
  }
}

// ---------- visuals ----------
function Dots({ n, numbered }) {
  return (
    <div className="mx-auto flex max-w-[16rem] flex-wrap justify-center gap-3" aria-label={`${n} נקודות`}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="pop flex h-10 w-10 items-center justify-center rounded-full bg-sky-400 text-lg font-extrabold text-white shadow" style={{ animationDelay: numbered ? `${i * 0.35}s` : '0s' }}>
          {numbered ? i + 1 : ''}
        </span>
      ))}
    </div>
  );
}

function NumberRow({ to, lit, focus, onTap }) {
  return (
    <div className="grid grid-cols-5 gap-2" dir="rtl">
      {Array.from({ length: to }).map((_, k) => {
        const n = k + 1;
        const on = n <= lit;
        const isFocus = n === focus;
        return (
          <button key={n} type="button" disabled={!onTap} onClick={() => onTap?.(n)}
            className={`flex h-14 items-center justify-center rounded-2xl border-4 text-2xl font-extrabold transition ${on ? 'border-sun-400 bg-sun-200 text-amber-800' : isFocus ? 'glow border-sky-400 bg-sky-50 text-sky-700' : 'border-slate-200 bg-white text-slate-300'}`}>
            {on ? n : isFocus ? `${n}?` : n}
          </button>
        );
      })}
    </div>
  );
}

function MicButton({ listening, disabled, onPress, label }) {
  return (
    <button type="button" disabled={disabled} onClick={onPress} aria-label={listening ? 'מקשיב' : label}
      className={`tap mx-auto flex h-32 w-32 flex-col items-center justify-center rounded-full text-6xl shadow-xl transition active:scale-95 disabled:opacity-40 ${listening ? 'glow bg-mint-400' : 'bg-sun-500'}`}>
      <span aria-hidden>{listening ? '👂' : '🎤'}</span>
    </button>
  );
}

// ---------- one exercise ----------
function SpeakItem({ item, name, parentMode, onDone, onBlocked }) {
  const { speak, stop } = useHebrewTTS();
  const [phase, setPhase] = useState('prompt'); // prompt | ready | listening | right | hint
  const [attempts, setAttempts] = useState(0);
  const [heard, setHeard] = useState('');
  const [hint, setHint] = useState({ text: '', speech: '' });
  const [note, setNote] = useState('');
  const [lit, setLit] = useState(0); // counting: numbers already said in order
  const [usedParent, setUsedParent] = useState(false);
  const recRef = useRef(null);
  const alive = useRef(true);
  const prompt = promptOf(item, name);

  // Waits for the spoken line, but never longer than 10s (some Android voices never report the end).
  const say = async (text) => { if (text) await Promise.race([speak(text), new Promise((r) => setTimeout(r, 10000))]); };

  useEffect(() => {
    alive.current = true;
    (async () => { await say(prompt.speech); if (alive.current) setPhase('ready'); })();
    return () => { alive.current = false; recRef.current?.stop(); stop(); };
  }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const right = async (extra = '', byParent = false) => {
    setPhase('right');
    successChime(); setTimeout(sparkle, 350);
    await say(`${extra}${pick(PRAISE)}${item.type === 'name' ? ` ${name}!` : ''}`);
    if (alive.current) setTimeout(() => alive.current && onDone({ attempts: attempts + 1, parent: byParent || usedParent }), 700);
  };

  const gentle = async (h) => {
    setAttempts((a) => a + 1);
    setHint(h);
    setPhase('hint');
    softTry();
    await say(h.speech);
  };

  // ----- judging -----
  const judge = (alts) => {
    setHeard(alts[0] || '');
    if (item.type === 'name') {
      if (matchName(alts, name).ok) return right();
      return gentle({
        text: `כמעט! אומרים לאט ובקול רם: "קוראים לי ${name}"`,
        speech: `כִּמְעַט! בּוֹאוּ נַגִּיד אֶת זֶה לְאַט וּבְקוֹל רָם: קוֹרְאִים לִי ${name}. עַכְשָׁו תּוֹרְכֶם!`,
      });
    }
    if (item.type === 'digit') {
      const r = matchNumber(alts, item.n);
      if (r.ok) return right(`נָכוֹן, זֶה ${NS[item.n]}! `);
      const start = r.said && r.said <= 10 ? `שָׁמַעְתִּי ${NS[r.said]}. ` : '';
      return gentle({
        text: `${r.said ? `שמעתי ${r.said}. ` : ''}בואו נספור את הנקודות יחד – יש כאן ${item.n}. אומרים: "${item.n}"`,
        speech: `${start}בּוֹאוּ נִסְפֹּר אֶת הַנְּקֻדּוֹת יַחַד: ${NS.slice(1, item.n + 1).join(', ')}. זֶה הַמִּסְפָּר ${NS[item.n]}. עַכְשָׁו תּוֹרְכֶם, אִמְרוּ: ${NS[item.n]}!`,
        dots: true,
      });
    }
    if (item.type === 'color') {
      const r = matchColor(alts, item.color.id);
      if (r.ok) return right(`נָכוֹן, זֶה ${item.color.speech}! `);
      return gentle({
        text: `${r.said ? `שמעתי "${r.said.label}". ` : ''}הצבע הזה נקרא ${item.color.label}. אומרים יחד: "${item.color.label}"`,
        speech: `${r.said ? `שָׁמַעְתִּי ${r.said.speech}. ` : ''}הַצֶּבַע הַזֶּה נִקְרָא ${item.color.speech}. אִמְרוּ אִתִּי: ${item.color.speech}!`,
        showName: true,
      });
    }
    return null;
  };

  const judgeCount = (alts, from) => {
    setHeard(alts[0] || '');
    const r = bestCounting(alts, from, item.to);
    const reached = Math.max(lit, r.reached);
    setLit(reached);
    if (r.complete || reached >= item.to) return right(from === 1 ? 'וָואוּ! סְפַרְתֶּם עַד עֶשֶׂר! ' : 'הִגַּעְנוּ עַד עֶשֶׂר! ');
    countHint(reached, r);
    return null;
  };

  const countHint = (reached, r = {}) => {
    const next = reached + 1;
    if (reached === 0) {
      return gentle(r.heardAny
        ? { text: 'מתחילים תמיד מ-1: "אחת, שתיים, שלוש…"', speech: 'מַתְחִילִים תָּמִיד מֵאַחַת. בּוֹאוּ נְנַסֶּה שׁוּב: אַחַת, שְׁתַּיִם, שָׁלוֹשׁ…' }
        : { text: 'לא שמעתי טוב. ננסה שוב, קצת יותר חזק?', speech: 'לֹא שָׁמַעְתִּי טוֹב. נְנַסֶּה שׁוּב? אֶפְשָׁר לְדַבֵּר קְצָת יוֹתֵר חָזָק.' });
    }
    const skip = r.wrongSaid && r.wrongSaid > next && r.wrongSaid <= 10 ? ` ${NS[r.wrongSaid]} מַגִּיעַ קְצָת אַחַר כָּךְ.` : '';
    return gentle({
      text: `יפה מאוד! ספרתם נכון עד ${reached}. אחרי ${reached} בא ${next}. ממשיכים מ-${next}`,
      speech: `יָפֶה מְאוֹד! סְפַרְתֶּם נָכוֹן עַד ${NS[reached]}. אַחֲרֵי ${NS[reached]} בָּא ${NS[next]}.${skip} בּוֹאוּ נַמְשִׁיךְ מֵהַמִּסְפָּר ${NS[next]}.`,
    });
  };

  // ----- listening -----
  const startListening = () => {
    tapSound(); stop(); setNote('');
    const isCount = item.type === 'count';
    const from = isCount ? lit + 1 : 0;
    let errored = false;
    let judged = false;
    setPhase('listening');
    recRef.current = listen({
      continuous: isCount,
      maxSeconds: isCount ? 20 : 7,
      onInterim: (alts) => {
        setHeard(alts[0] || '');
        if (isCount && bestCounting(alts, from, item.to).complete) recRef.current?.stop();
      },
      onFinal: (alts) => { if (!alive.current || errored) return; judged = true; if (isCount) judgeCount(alts, from); else judge(alts); },
      onError: (code) => {
        errored = true;
        if (!alive.current) return;
        if (['not-allowed', 'service-not-allowed', 'unsupported', 'audio-capture', 'network', 'language-not-supported'].includes(code)) onBlocked(code);
        else setNote('לא שמעתי כלום. לוחצים שוב על המיקרופון ומדברים בקול 🙂');
        setPhase('ready');
      },
      onEnd: () => {
        if (!alive.current) return;
        if (!judged && !errored) { setNote('לא שמעתי כלום. לוחצים שוב על המיקרופון ומדברים בקול 🙂'); setPhase('ready'); }
      },
    });
  };

  // ----- parent confirmation (by ear) -----
  const parentRight = () => { tapSound(); setUsedParent(true); if (item.type === 'count') setLit(item.to); right('', true); };
  const parentNotYet = () => { tapSound(); setUsedParent(true); judge(['']); };
  const parentStuckAt = (n) => { tapSound(); setUsedParent(true); const reached = Math.max(0, n - 1); setLit(reached); countHint(reached, { heardAny: true }); };

  const busy = phase === 'prompt' || phase === 'right';
  const showFix = phase === 'hint';
  const listening = phase === 'listening';
  const canSkip = attempts >= 3;

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <ScriptBox />
      <h2 className="text-2xl font-extrabold text-navy-800">{prompt.title}</h2>
      <button type="button" onClick={() => { tapSound(); say(showFix ? hint.speech : prompt.speech); }} className="tap rounded-full bg-sky-400 px-5 py-2 font-bold text-white shadow active:scale-95">🔊 הקרא שוב</button>

      {/* the thing to say */}
      <div className="w-full rounded-3xl bg-white p-5 shadow">
        {item.type === 'name' && (
          <div>
            <div className="text-7xl">🙋</div>
            {showFix && <div className="pop mt-3 text-5xl font-extrabold tracking-wide text-sky-700">{name}</div>}
          </div>
        )}
        {item.type === 'count' && <NumberRow to={item.to} lit={lit} focus={phase === 'right' ? 0 : lit + 1} onTap={parentMode && !busy ? parentStuckAt : null} />}
        {item.type === 'digit' && (
          <div className="flex flex-col items-center gap-4">
            <div className="text-8xl font-extrabold text-navy-800">{item.n}</div>
            <Dots key={showFix ? `fix-${attempts}` : 'plain'} n={item.n} numbered={showFix} />
          </div>
        )}
        {item.type === 'color' && (
          <div className="flex flex-col items-center gap-3">
            <div className="h-32 w-32 rounded-full border-4 border-white shadow-lg" style={{ background: item.color.hex }} aria-label="עיגול צבעוני" />
            {showFix && <div className="pop text-4xl font-extrabold" style={{ color: item.color.hex === '#facc15' ? '#b45309' : item.color.hex }}>{item.color.label}</div>}
          </div>
        )}
      </div>

      {/* feedback */}
      {phase === 'right' && <div className="pop text-4xl font-extrabold text-amber-600">⭐ כל הכבוד! ⭐</div>}
      {showFix && (
        <div className="pop w-full rounded-3xl border-2 border-sky-200 bg-sky-50 p-4 text-xl font-bold leading-snug text-navy-800">💡 {hint.text}</div>
      )}

      {/* action */}
      {!parentMode && phase !== 'right' && (
        <>
          <MicButton listening={listening} disabled={busy} onPress={listening ? () => recRef.current?.stop() : startListening}
            label={item.type === 'count' && lit > 0 ? `ממשיכים מ-${lit + 1}` : 'לוחצים ומדברים'} />
          <div className="text-lg font-bold text-navy-700">
            {listening ? (item.type === 'count' ? 'אני מקשיב… כשסיימתם לוחצים שוב ✋' : 'אני מקשיב… 👂') : busy ? 'רגע, מקשיבים להוראה…' : item.type === 'count' && lit > 0 ? `🎤 ממשיכים מ-${lit + 1}` : showFix ? '🎤 עכשיו תורכם!' : '🎤 לוחצים ומדברים'}
          </div>
        </>
      )}
      {note && <div className="rounded-2xl bg-sun-100 p-3 font-bold text-navy-700">{note}</div>}

      {parentMode && phase !== 'right' && (
        <div className="w-full rounded-2xl bg-navy-700 p-3 text-white">
          <p className="mb-2 text-sm">{item.type === 'count' ? 'הורה: הילד סופר בקול. נתקע? לחצו על המספר שבו נעצר.' : 'הורה: הילד אומר בקול, ואתם מקשיבים.'}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" disabled={busy} onClick={parentRight} className="tap rounded-xl bg-mint-400 py-3 font-bold">✓ אמר נכון</button>
            {item.type !== 'count' && <button type="button" disabled={busy} onClick={parentNotYet} className="tap rounded-xl bg-navy-600 py-3 font-bold">💡 צריך עזרה</button>}
          </div>
        </div>
      )}

      {/* small helpers for the parent, only after a first miss */}
      {!parentMode && attempts > 0 && phase !== 'right' && (
        <div className="mt-2 w-full rounded-2xl bg-white/70 p-3 text-sm text-navy-600">
          {heard && <div className="mb-2">👂 הטלפון שמע: <span className="font-bold">"{heard}"</span></div>}
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" disabled={busy || listening} onClick={parentRight} className="rounded-xl bg-mint-100 px-3 py-2 font-bold text-navy-700">👍 הורה: נשמע נכון</button>
            {canSkip && <button type="button" disabled={busy || listening} onClick={() => { tapSound(); onDone({ attempts, parent: true, skipped: true }); }} className="rounded-xl bg-navy-50 px-3 py-2 font-bold text-navy-700">⏭ נמשיך, ננסה בפעם אחרת</button>}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- done ----------
function Done({ results, onClose }) {
  const { addPracticeLog } = useApp();
  const [saved, setSaved] = useState(false);
  const firstTry = results.filter((r) => r.attempts <= 1 && !r.parent).length;
  useEffect(() => { successChime(); setTimeout(sparkle, 400); }, []);
  const rate = async (rating) => { tapSound(); await addPracticeLog({ activity: SPEAK_ACTIVITY, rating }); setSaved(true); setTimeout(sparkle, 100); };
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <div className="pop text-8xl">{saved ? '⭐' : '🎉'}</div>
      <h2 className="text-3xl font-extrabold text-navy-800">{saved ? 'קיבלתם כוכב!' : 'כל הכבוד! דיברתם בקול!'}</h2>
      <div className="flex gap-1 text-3xl">{results.map((_, i) => <span key={i}>🌟</span>)}</div>
      {!saved ? (
        <div className="w-full rounded-2xl bg-navy-700 p-3 text-white">
          <p className="mb-1 text-sm">הורה: {firstTry} מתוך {results.length} נאמרו נכון כבר בפעם הראשונה. איך הלך?</p>
          <div className="grid grid-cols-3 gap-2">
            {PRACTICE_RATINGS.map((r) => (
              <button key={r.id} type="button" onClick={() => rate(r.id)} className="tap rounded-xl bg-navy-600 px-1 py-3 text-sm font-bold active:bg-mint-400"><div className="text-2xl">{r.emoji}</div>{r.label}</button>
            ))}
          </div>
        </div>
      ) : (
        <button type="button" onClick={onClose} className="tap rounded-2xl bg-mint-400 px-10 py-3 text-xl font-bold text-white shadow-md">חזרה למשימות</button>
      )}
    </div>
  );
}

// ---------- intro + flow ----------
const BLOCK_TEXT = {
  'not-allowed': 'הדפדפן לא קיבל רשות להשתמש במיקרופון. בכרום: לוחצים על הסמל שמשמאל לכתובת ← הרשאות ← מיקרופון ← אישור, ואז חוזרים לכאן.',
  'service-not-allowed': 'הדפדפן לא מאפשר זיהוי דיבור כאן. כדאי לפתוח את האפליקציה בכרום.',
  unsupported: 'בדפדפן הזה אין זיהוי דיבור. בכרום באנדרואיד זה עובד.',
  'audio-capture': 'לא הצלחתי לשמוע דרך המיקרופון. אולי אפליקציה אחרת משתמשת בו.',
  network: 'זיהוי הדיבור בעברית צריך חיבור לאינטרנט.',
  'language-not-supported': 'זיהוי דיבור בעברית לא זמין בדפדפן הזה.',
};

export default function SpeakStage({ onClose, onHome }) {
  const { profile } = useApp();
  const { stop } = useHebrewTTS();
  const name = profile?.firstName || '';
  const items = useMemo(() => buildSession(!!name), [name]);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [results, setResults] = useState([]);
  const [parentMode, setParentMode] = useState(!recognitionSupported());
  const [blocked, setBlocked] = useState(recognitionSupported() ? '' : 'unsupported');

  const done = results.length >= items.length;
  const next = (r) => { setResults((rs) => [...rs, r]); setI((k) => k + 1); };
  const exit = (fn) => { stop(); fn(); };
  useBack(true, () => exit(onClose));

  return (
    <RestGate><div className="child-zone fixed inset-0 z-40 flex flex-col bg-[#fff6ee]">
      <header className="border-b border-sun-200 bg-sun-100 px-3 py-2">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exit(onHome)} className="tap rounded-xl bg-white px-3 py-2 text-sm font-bold text-navy-700 shadow">🏠 חזרה להתחלה</button>
          <button type="button" onClick={() => exit(onClose)} className="tap flex-1 rounded-xl bg-white px-2 py-2 text-xs font-bold text-navy-700 shadow">⏸ יוצאים להפסקה</button>
          <RestButton className="rounded-xl bg-white px-3 text-2xl shadow" />
        </div>
        <div className="mt-1 text-center text-sm font-bold text-navy-700">🎤 מדברים בקול</div>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 overflow-y-auto px-4 py-4">
        {!started ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="floaty text-8xl">🎤</div>
            <h1 className="text-3xl font-extrabold text-navy-800">מדברים בקול!</h1>
            <p className="text-lg text-navy-700">אומרים את השם, סופרים עד 10, ואומרים איזה מספר ואיזה צבע רואים.</p>
            <div className="w-full rounded-2xl border-2 border-navy-100 bg-white p-3 text-right text-navy-700">
              <div className="mb-1 text-sm font-bold text-navy-600">💬 להורה</div>
              <p className="leading-relaxed">הילד לוחץ על המיקרופון הגדול ומדבר. כשהוא צודק הוא מקבל חיזוק, וכשלא – האפליקציה מראה ואומרת בדיוק מה לתקן ומזמינה לנסות שוב, בלי "טעות" ובלי הפסד. הטלפון לא תמיד מבין דיבור של ילדים, אז אחרי ניסיון ראשון מופיע כפתור "הורה: נשמע נכון". בפעם הראשונה כרום יבקש רשות למיקרופון. צריך אינטרנט.</p>
              {name ? null : <p className="mt-2 font-bold">כדי לתרגל את השם, הוסיפו שם פרטי באזור ההורים ← הגדרות.</p>}
            </div>
            {blocked && <div className="w-full rounded-2xl bg-sun-100 p-3 text-right font-bold text-navy-700">ℹ️ {BLOCK_TEXT[blocked] || BLOCK_TEXT.unsupported} בינתיים משחקים עם הורה שמקשיב ולוחץ.</div>}
            <button type="button" onClick={() => { tapSound(); setStarted(true); }} className="tap rounded-full bg-sun-500 px-10 py-4 text-2xl font-extrabold text-white shadow-lg active:scale-95">מתחילים 🚀</button>
            {!parentMode && <button type="button" onClick={() => setParentMode(true)} className="text-sm text-slate-500 underline">לשחק בלי מיקרופון (ההורה מקשיב ולוחץ)</button>}
          </div>
        ) : done ? (
          <Done results={results} onClose={onClose} />
        ) : (
          <>
            {blocked && started && (
              <div className="mb-3 rounded-2xl bg-sun-100 p-3 text-right text-sm font-bold text-navy-700">
                ℹ️ {BLOCK_TEXT[blocked] || BLOCK_TEXT.unsupported} ממשיכים עם הורה שמקשיב ולוחץ.
                {recognitionSupported() && parentMode && <button type="button" onClick={() => { setBlocked(''); setParentMode(false); }} className="mr-2 text-sky-700 underline">לנסות שוב מיקרופון</button>}
              </div>
            )}
            <SpeakItem key={items[i].id} item={items[i]} name={name} parentMode={parentMode}
              onDone={next} onBlocked={(code) => { setBlocked(code); setParentMode(true); }} />
            <div className="mt-6 flex justify-center gap-1">{items.map((_, k) => <span key={k} className={`h-2.5 w-2.5 rounded-full ${k <= i ? 'bg-sun-500' : 'bg-sun-200'}`} />)}</div>
          </>
        )}
      </main>
    </div></RestGate>
  );
}
