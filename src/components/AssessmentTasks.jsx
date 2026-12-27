import React, { useState } from 'react';
import { MOTOR_OBSERVATION, SCALE } from '../data/assessmentData.js';
import { LETTERS, letterByCh, letterSpeech } from '../data/vocab.js';
import AlphabetVoice from './AlphabetVoice.jsx';
import RoomGame from './RoomGame.jsx';
import SayLetter from './SayLetter.jsx';
import { recognitionSupported } from '../utils/speechRecognizer.js';
import PhotoCapture from './PhotoCapture.jsx';
import ScriptBox from './ScriptBox.jsx';
import ReadAgainButton from './ReadAgainButton.jsx';
import { ShapesRef, CuttingRef, WordsRef } from './PaperRefs.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound } from '../utils/sfx.js';

export function ParentScript({ text }) {
  if (!text) return null;
  return (
    <div className="mb-4 rounded-2xl border-2 border-navy-100 bg-white p-3 text-right no-print">
      <div className="mb-1 text-sm font-bold text-navy-600">💬 מה להגיד לילד</div>
      <p className="leading-relaxed text-navy-700">{text}</p>
    </div>
  );
}

const NEXT = 'bg-mint-400 text-white';
export function NextButton({ onClick, disabled, children = 'המשיכו ➜' }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`tap mx-auto mt-5 block rounded-2xl px-10 py-3 text-xl font-bold shadow-md active:scale-95 disabled:opacity-40 ${NEXT}`}>{children}</button>
  );
}

const STATE_STYLE = {
  known: 'bg-mint-200 border-mint-400', partial: 'bg-sun-200 border-sun-400', unknown: 'bg-slate-200 border-slate-300', none: 'bg-white border-transparent',
};
const STATE_NEXT = { none: 'known', known: 'partial', partial: 'unknown', unknown: 'none' };

// Solo version of the letter board: the app asks, listens and marks. A parent can still mark by hand,
// and can reopen the stop later to correct a letter the phone misheard.
function LetterBoardVoice({ task, letters, onChange, onDone, onManual }) {
  const [i, setI] = useState(() => Math.max(0, task.letters.findIndex((c) => !letters[c])));
  const ch = task.letters[i];
  const heard = (r) => {
    if (r.blocked) { onManual(); return; }
    const mark = r.ok ? (r.tries === 1 ? 'known' : 'partial') : r.other ? 'unknown' : null; // silence, or words the phone did not understand, mark nothing
    if (mark) onChange({ data: { letters: { ...letters, [ch]: mark } } });
    if (i + 1 < task.letters.length) setI(i + 1); else onDone();
  };
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <ScriptBox />
      <h2 className="text-2xl font-extrabold text-navy-800">איזו אות זאת?</h2>
      <div key={ch} className="pop flex h-52 w-52 items-center justify-center rounded-[2.5rem] border-8 border-sun-400 bg-white text-[9rem] font-extrabold leading-none text-navy-800 shadow-lg">{ch}</div>
      <SayLetter key={`say-${ch}`} ch={ch} teach={false} maxTries={2} intro={i ? 'וְאֵיזוֹ אוֹת זֹאת?' : 'אֵיזוֹ אוֹת זֹאת? אִמְרוּ בְּקוֹל!'} onResult={heard} />
      <div className="text-sm font-bold text-navy-600">{i + 1} מתוך {task.letters.length}</div>
      <button type="button" onClick={onManual} className="text-sm text-slate-500 underline">הורה: לסמן ידנית במקום</button>
    </div>
  );
}

export function LetterBoardTask({ task, result, onChange, onDone }) {
  const letters = result?.data?.letters || {};
  const [voice, setVoice] = useState(() => recognitionSupported() && !result?.done && task.letters.some((c) => !letters[c]));
  const cycle = (ch) => {
    tapSound();
    const next = STATE_NEXT[letters[ch] || 'none'];
    const copy = { ...letters };
    if (next === 'none') delete copy[ch]; else copy[ch] = next;
    onChange({ data: { letters: copy } });
  };
  const marked = Object.keys(letters).length;
  if (voice) return <LetterBoardVoice task={task} letters={letters} onChange={onChange} onDone={onDone} onManual={() => setVoice(false)} />;
  return (
    <div>
      <ScriptBox />
      <div className="mb-4 flex justify-center"><ReadAgainButton text={task.speechText} /></div>
      <ParentScript text={task.parentScript} />
      <div className="grid grid-cols-4 gap-3">
        {task.letters.map((ch) => (
          <button key={ch} type="button" onClick={() => cycle(ch)} aria-label={`אות ${ch}`}
            className={`tap flex h-20 items-center justify-center rounded-2xl border-4 text-5xl font-extrabold text-navy-800 shadow-md active:scale-95 ${STATE_STYLE[letters[ch] || 'none']}`}>{ch}</button>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-navy-600">הקשה חוזרת על אות: ירוק (שם וצליל) ← צהוב (חלקי) ← אפור (עדיין לא) ← ניקוי</p>
      <NextButton onClick={onDone} disabled={marked === 0}>סיימנו ➜</NextButton>
    </div>
  );
}

export function LetterExplorerRow({ ch }) {
  const { speak } = useHebrewTTS();
  const l = letterByCh(ch);
  return <button type="button" onClick={() => speak(letterSpeech(l))} className="tap text-4xl font-bold">{l.ch}</button>;
}
export { LETTERS };

export function ParentOnlyTask({ task, onDone, canContinue }) {
  const { speak } = useHebrewTTS();
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <ScriptBox />
      <div className="floaty text-7xl">{task.icon}</div>
      <ParentScript text={task.parentScript} />
      {task.prompts.map((p, i) => (
        <div key={i} className="w-full rounded-2xl bg-white p-4 shadow">
          <p className="mb-3 text-lg font-bold text-navy-800">{p.text}</p>
          <button type="button" onClick={() => { tapSound(); speak(p.speechText); }} className="tap rounded-full bg-sky-400 px-6 py-3 text-lg font-bold text-white">🔊 {task.prompts.length > 1 ? `הקרא הוראה ${i + 1}` : 'הקרא'}</button>
        </div>
      ))}
      <NextButton onClick={onDone} disabled={!canContinue}>סיימנו ➜</NextButton>
      {!canContinue && <p className="text-xs text-navy-600">סמנו בשורת ההורה למטה איך הלך, כדי להמשיך.</p>}
    </div>
  );
}

// Fills in the rating and note a solo game worked out, unless a parent has written their own.
const autoPatch = (result, rating, note) => {
  const auto = result?.data?.auto;
  return {
    data: { auto: { rating, note } },
    ...(result?.rating == null || result.rating === auto?.rating ? { rating } : {}),
    ...(!result?.note || result.note === auto?.note ? { note } : {}),
  };
};

// The alphabet in order: the app listens, lights up what it hears and fills in the parent's rating and note.
// Without a microphone, or when the parent prefers, it is the usual parent-led task.
export function AlphabetTask({ task, result, onChange, onDone, canContinue }) {
  const [voice, setVoice] = useState(() => recognitionSupported() && result?.rating == null);
  const [why, setWhy] = useState('');
  const heard = ({ reached, missed, helped, heard: any }) => {
    if (any) {
      const own = helped.length ? LETTERS.findIndex((l) => l.ch === helped[0]) : reached; // before the first help
      const rating = !helped.length && reached >= LETTERS.length && missed.length <= 3 ? 'easy' : own - task.start >= 7 ? 'hint' : 'hard';
      const note = [own > task.start ? `נשמע לבד עד האות ${LETTERS[own - 1].ch}` : 'לא נשמע רצף לבד', helped.length && `נעזר באותיות ${helped.join(', ')}`, missed.length && `לא נשמעו בבירור: ${missed.join(', ')}`].filter(Boolean).join('. ');
      onChange(autoPatch(result, rating, note));
    }
    onDone();
  };
  if (voice) return <AlphabetVoice start={task.start} intro={task.prompts[0].speechText} onDone={heard} onManual={() => setVoice(false)} onBlocked={(w) => { setWhy(w); setVoice(false); }} />;
  return (
    <>
      {why && <div className="mb-3 rounded-2xl bg-sun-100 p-3 text-right text-sm font-bold text-navy-700">ℹ️ להורה: {why}</div>}
      {recognitionSupported() && <button type="button" onClick={() => { tapSound(); setWhy(''); setVoice(true); }} className="tap mx-auto mb-4 block rounded-2xl bg-sun-500 px-6 py-3 text-lg font-bold text-white shadow-md">🎤 אומרים לאפליקציה</button>}
      <ParentOnlyTask task={task} canContinue={canContinue} onDone={onDone} />
    </>
  );
}

// Spoken instructions of 2–3 steps: a game the app checks by itself, or the same thing in the real room with a parent.
export function RoomTask({ task, result, onChange, onDone, canContinue, onExit, onSkip }) {
  const [game, setGame] = useState(() => result?.rating == null);
  const played = (rounds) => {
    const avg = rounds.reduce((n, r) => n + r.score, 0) / rounds.length;
    const alone = (k) => { const of = rounds.filter((r) => r.steps === k); return `${k} שלבים: ${of.filter((r) => r.score === 1).length} מתוך ${of.length} בשמיעה ראשונה`; };
    onChange(autoPatch(result, avg >= 0.85 ? 'easy' : avg >= 0.4 ? 'hint' : 'hard', `במשחק על המסך. ${alone(2)}. ${alone(3)}`));
    onDone();
  };
  if (game) return <RoomGame version={task.version} onDone={played} onManual={() => setGame(false)} onExit={onExit} onSkip={onSkip} />;
  return (
    <>
      <button type="button" onClick={() => { tapSound(); setGame(true); }} className="tap mx-auto mb-4 block rounded-2xl bg-sun-500 px-6 py-3 text-lg font-bold text-white shadow-md">🎮 משחקים על המסך</button>
      <ParentOnlyTask task={task} canContinue={canContinue} onDone={onDone} />
    </>
  );
}

export function PaperTask({ task, photo, onPhoto, onDone, canContinue }) {
  return (
    <div className="flex flex-col gap-4">
      <ScriptBox />
      <div className="flex justify-center"><ReadAgainButton text={task.speechText} /></div>
      <div className="rounded-2xl bg-sky-100 p-4 text-center">
        <div className="mb-1 text-5xl">{task.icon}</div>
        <p className="text-xl font-bold text-navy-800">{task.instruction}</p>
        <p className="mt-1 text-sm text-navy-600">על דף נייר אמיתי, עם עיפרון (או מספריים) – לא על המסך 📄</p>
      </div>
      {task.refs === 'shapes' && <ShapesRef />}
      {task.refs === 'cutting' && <CuttingRef />}
      {task.words && <WordsRef words={task.words} />}
      <ParentScript text={task.parentScript} />
      <PhotoCapture photo={photo} onChange={onPhoto} label={task.optionalPhoto ? 'צילום (רשות)' : 'צלמו את הדף'} />
      <NextButton onClick={onDone} disabled={!canContinue}>סיימנו ➜</NextButton>
      {!canContinue && <p className="text-center text-xs text-navy-600">סמנו בשורת ההורה למטה איך הלך, כדי להמשיך.</p>}
    </div>
  );
}

function Chips({ options, value, onPick }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.label} type="button" onClick={() => onPick(o.v)}
          className={`tap rounded-full px-4 py-2 font-bold ${value === o.v ? 'bg-mint-400 text-white' : 'bg-white text-navy-700 shadow'}`}>{o.label}</button>
      ))}
    </div>
  );
}

export function ObservationTask({ task, result, onChange, onDone }) {
  const ans = result?.data?.answers || {};
  const set = (id, v) => onChange({ data: { answers: { ...ans, [id]: v } } });
  const all = [...MOTOR_OBSERVATION.fine, ...MOTOR_OBSERVATION.gross];
  const complete = all.every((f) => ans[f.id] != null);
  return (
    <div className="flex flex-col gap-4">
      <ScriptBox />
      <div className="flex justify-center"><ReadAgainButton text={task.speechText} /></div>
      <ParentScript text={task.parentScript} />
      {[['כתיבה ויד', MOTOR_OBSERVATION.fine], ['מוטוריקה גסה', MOTOR_OBSERVATION.gross]].map(([title, list]) => (
        <section key={title} className="rounded-2xl bg-navy-50 p-3">
          <h3 className="mb-2 font-extrabold text-navy-800">{title}</h3>
          {list.map((f) => (
            <div key={f.id} className="mb-3">
              <div className="mb-1 text-sm font-bold text-navy-600">{f.label}</div>
              <Chips options={f.options} value={ans[f.id]} onPick={(v) => set(f.id, v)} />
            </div>
          ))}
        </section>
      ))}
      <NextButton onClick={onDone} disabled={!complete}>שמירה והמשך ➜</NextButton>
      {!complete && <p className="text-center text-xs text-navy-600">נא למלא את כל השורות (אפשר לבחור את האפשרות הקרובה ביותר).</p>}
    </div>
  );
}

export function QuestionnaireTask({ task, answers, onChange, onDone }) {
  const a = answers || {};
  const complete = task.items.every((it) => a[it.id]);
  return (
    <div className="parent-theme -mx-4 flex flex-col gap-4 rounded-2xl p-4">
      <ParentScript text={task.parentScript} />
      {task.items.map((it) => (
        <div key={it.id} className="rounded-2xl bg-white p-3 shadow-sm">
          <p className="mb-2 font-medium text-navy-800">{it.text}</p>
          <div className="grid grid-cols-2 gap-2">
            {SCALE.map((s) => (
              <button key={s.value} type="button" onClick={() => onChange({ ...a, [it.id]: s.value })}
                className={`tap rounded-xl px-2 py-2 text-sm font-bold ${a[it.id] === s.value ? 'bg-navy-700 text-white' : 'bg-navy-50 text-navy-700'}`}>{s.label}</button>
            ))}
          </div>
        </div>
      ))}
      <textarea value={a.note || ''} onChange={(e) => onChange({ ...a, note: e.target.value })} rows={3} placeholder="הערות (לא חובה)" className="w-full rounded-xl border border-navy-100 bg-white p-3" />
      <NextButton onClick={onDone} disabled={!complete}>שמירה וסיום ✔</NextButton>
      {!complete && <p className="text-center text-xs text-navy-600">יש לענות על כל השאלות כדי לשמור.</p>}
    </div>
  );
}
