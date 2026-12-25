import React, { useEffect, useMemo, useState } from 'react';
import Visual from './Visual.jsx';
import ScriptBox from './ScriptBox.jsx';
import ReadAgainButton from './ReadAgainButton.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound, successChime, sparkle, softTry } from '../utils/sfx.js';
import { strip } from '../data/vocab.js';
import { emitCompanion } from '../utils/companion.js';
import VoiceSay from './VoiceSay.jsx';
import { TRY_LINES, HINT_LINE } from '../data/characters.js';

const shuffle = (arr, avoidIdentity = false) => {
  const a = [...arr];
  for (let k = 0; k < 4; k++) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    if (!avoidIdentity || a.some((x, i) => x !== arr[i])) break;
  }
  return a;
};

const MAX_ASSESS_MISSES = 2;
const autoFor = (misses) => (misses === 0 ? 1 : misses === 1 ? 0.5 : 0.25);

function Prompt({ item }) {
  return (
    <div className="mb-3 flex flex-col items-center gap-3 text-center">
      {item.prompt && <h2 className="text-2xl font-extrabold text-navy-800">{item.prompt}</h2>}
      {item.visual && <div className="flex w-full justify-center"><Visual v={item.visual} /></div>}
    </div>
  );
}

function Feedback({ msg }) {
  return <div className="mt-3 min-h-[2rem] text-center text-xl font-bold text-sky-600" aria-live="polite">{msg}</div>;
}

function optionBox(o, extra) {
  if (o.visual) return <Visual v={o.visual} small />;
  if (o.big) return <span className="text-5xl font-extrabold text-navy-800">{o.label}</span>;
  return (
    <span className="flex flex-col items-center gap-1">
      {o.emoji && <span className="text-5xl leading-none">{o.emoji}</span>}
      {(!o.emoji || extra) && <span className="text-xl font-bold text-navy-800">{strip(o.label)}</span>}
    </span>
  );
}

function ChoiceItem({ item, mode, hintBoost, onDone }) {
  const { speak } = useHebrewTTS();
  const options = useMemo(() => shuffle(item.options), [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [wrong, setWrong] = useState([]);
  const [right, setRight] = useState(null);
  const [ended, setEnded] = useState(false);
  const [msg, setMsg] = useState('');
  const [sayStage, setSayStage] = useState(null); // pending onDone payload while the child says the word aloud
  const speakOpts = item.speakOptions ?? mode === 'practice';
  const showHint = mode === 'practice' && wrong.length >= (hintBoost ? 1 : 2) && right == null;

  const pick = (o, i) => {
    if (right != null || ended) return;
    tapSound();
    if (speakOpts && o.speechText) speak(o.speechText);
    if (o.correct) {
      setRight(i); setMsg('כל הכבוד! 🌟'); emitCompanion('cheer');
      setTimeout(() => { successChime(); sparkle(); }, 200);
      const payload = { auto: autoFor(wrong.length), attempts: wrong.length + 1 };
      setTimeout(() => (item.sayAloud ? setSayStage(payload) : onDone(payload)), 1300);
    } else {
      softTry();
      const w = [...wrong, i];
      setWrong(w);
      if (mode === 'assessment' && w.length >= MAX_ASSESS_MISSES) {
        setEnded(true); setMsg('כל הכבוד על המאמץ! נמשיך הלאה 💛');
        setTimeout(() => onDone({ auto: 0, attempts: w.length }), 1300);
      } else {
        const hintNow = mode === 'practice' && w.length >= (hintBoost ? 1 : 2);
        const line = hintNow ? HINT_LINE : TRY_LINES[(w.length - 1) % TRY_LINES.length];
        emitCompanion('say', line.t);
        if (mode === 'practice') setTimeout(() => speak(line.n), 900);
        setMsg(showHintMsg(w.length, hintBoost, mode));
      }
    }
  };

  const style = item.optionStyle;
  const cls = (i, o) => [
    'tap flex items-center justify-center rounded-2xl border-4 bg-white p-3 shadow-md transition active:scale-95',
    right === i ? 'border-mint-400 bg-mint-100 pop' : 'border-transparent',
    wrong.includes(i) ? 'opacity-45' : '',
    showHint && o.correct ? 'glow border-sun-400' : '',
  ].join(' ');
  const grid = style === 'groups' ? 'grid-cols-2' : style === 'visual' ? 'grid-cols-2' : style === 'tokens' || style === 'letters' ? 'grid-cols-2' : options.length > 3 ? 'grid-cols-2' : 'grid-cols-3';

  return (
    <div>
      <Prompt item={item} />
      <div className={`grid gap-3 ${grid}`}>
        {options.map((o, i) => {
          const eq = style === 'groups' && o.label === 'שווה';
          return (
            <button key={i} type="button" onClick={() => pick(o, i)} disabled={ended}
              className={`${cls(i, o)} ${eq ? 'col-span-2 min-h-[64px]' : style === 'groups' ? 'min-h-[150px]' : 'min-h-[96px]'}`} aria-label={strip(o.label)}>
              {eq ? <span className="text-2xl font-extrabold text-navy-700">🟰 שווה</span> : style === 'tokens' ? <span className="text-6xl leading-none">{o.emoji}</span>
                : style === 'letters' ? <span className="text-6xl font-extrabold text-navy-800">{o.label}</span>
                : optionBox(o, item.options.every((x) => x.emoji) && mode === 'practice')}
            </button>
          );
        })}
      </div>
      <Feedback msg={msg} />
      {sayStage && <VoiceSay word={strip(options.find((o) => o.correct).label)} wordN={options.find((o) => o.correct).speechText} itemId={item.id} onFinish={() => onDone(sayStage)} />}
    </div>
  );
}

const showHintMsg = (n, hintBoost, mode) => (mode === 'practice' && n >= (hintBoost ? 1 : 2) ? 'הנה רמז קטן – משהו מנצנץ ✨' : 'כמעט! נסו עוד פעם 🙂');

function ClapItem({ item, mode, hintBoost, onDone }) {
  const { speak } = useHebrewTTS();
  const [n, setN] = useState(0);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState('');
  const [finished, setFinished] = useState(false);
  const clap = () => { if (finished) return; tapSound(); setN((x) => x + 1); };
  const check = () => {
    if (n === item.syllables) {
      setFinished(true); setMsg('כל הכבוד! 🌟'); emitCompanion('cheer'); successChime(); sparkle();
      setTimeout(() => onDone({ auto: autoFor(tries), attempts: tries + 1 }), 1300);
    } else {
      softTry(); emitCompanion('try');
      const t = tries + 1; setTries(t); setN(0);
      if (mode === 'assessment' && t >= MAX_ASSESS_MISSES) {
        setFinished(true); setMsg('כל הכבוד על המאמץ! נמשיך הלאה 💛');
        setTimeout(() => onDone({ auto: 0, attempts: t }), 1300);
      } else {
        setMsg('בואו ננסה שוב, לאט לאט 🙂');
        if (mode === 'practice' && t >= (hintBoost ? 1 : 2)) speak(item.word.n);
      }
    }
  };
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-8xl leading-none">{item.word.e}</div>
      <button type="button" onClick={() => speak(item.word.n)} className="tap rounded-full bg-sky-100 px-5 py-2 text-2xl font-extrabold text-sky-700">{strip(item.word.n)} 🔊</button>
      <div className="flex h-8 gap-2" aria-label="מונה הברות">
        {Array.from({ length: n }).map((_, i) => <span key={i} className="pop h-6 w-6 rounded-full bg-sun-400" />)}
      </div>
      <button type="button" onClick={clap} className="tap flex h-32 w-32 items-center justify-center rounded-full bg-sun-400 text-6xl shadow-lg active:scale-90" aria-label="מחיאת כף">👏</button>
      <div className="flex gap-3">
        <button type="button" onClick={() => setN(0)} className="tap rounded-xl bg-slate-100 px-4 py-2 font-bold text-slate-600">מתחילים מחדש</button>
        <button type="button" disabled={n === 0 || finished} onClick={check} className="tap rounded-xl bg-mint-400 px-6 py-2 text-lg font-bold text-white disabled:opacity-40">סיימתי ✔</button>
      </div>
      <Feedback msg={msg} />
    </div>
  );
}

function SequenceItem({ item, mode, hintBoost, onDone }) {
  const { speak } = useHebrewTTS();
  const cards = useMemo(() => item.cards.map((c, i) => ({ ...c, order: i })), [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = useMemo(() => shuffle(cards, true), [cards]);
  const [picked, setPicked] = useState([]);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState('');
  const [finished, setFinished] = useState(false);
  const speakOpts = item.speakOptions ?? true;
  const nextCorrect = picked.length;
  const hint = mode === 'practice' && tries >= (hintBoost ? 1 : 2) && !finished;

  const tap = (c) => {
    if (finished || picked.includes(c.order)) return;
    tapSound(); if (speakOpts) speak(c.speechText);
    const p = [...picked, c.order];
    setPicked(p);
    if (p.length === cards.length) {
      if (p.every((o, i) => o === i)) {
        setFinished(true); setMsg('כל הכבוד! 🌟'); emitCompanion('cheer'); successChime(); sparkle();
        setTimeout(() => onDone({ auto: autoFor(tries), attempts: tries + 1 }), 1400);
      } else {
        softTry(); emitCompanion('try');
        const t = tries + 1; setTries(t);
        if (mode === 'assessment' && t >= MAX_ASSESS_MISSES) {
          setFinished(true); setMsg('כל הכבוד על המאמץ! נמשיך הלאה 💛');
          setTimeout(() => onDone({ auto: 0, attempts: t }), 1300);
        } else { setMsg('אולי נסדר בסדר אחר? ננסה שוב 🙂'); setTimeout(() => setPicked([]), 700); }
      }
    }
  };
  return (
    <div>
      <Prompt item={item} />
      <div className="mb-4 flex justify-center gap-3" aria-label="הסדר שנבחר">
        {cards.map((_, i) => {
          const c = cards.find((x) => x.order === picked[i]);
          return <div key={i} className={`flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-dashed text-5xl ${c ? 'pop border-mint-400 bg-mint-100' : 'border-sky-300 bg-white/60 text-sky-300 text-2xl'}`}>{c ? c.emoji : i + 1}</div>;
        })}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {shown.map((c) => (
          <button key={c.order} type="button" onClick={() => tap(c)} disabled={picked.includes(c.order)}
            className={`tap flex min-h-[110px] flex-col items-center justify-center gap-1 rounded-2xl bg-white p-2 shadow-md active:scale-95 ${picked.includes(c.order) ? 'opacity-30' : ''} ${hint && c.order === nextCorrect ? 'glow border-4 border-sun-400' : ''}`}>
            <span className="text-5xl leading-none">{c.emoji}</span>
            <span className="text-sm font-bold text-navy-700">{c.label}</span>
          </button>
        ))}
      </div>
      <Feedback msg={msg} />
    </div>
  );
}

function ListenItem({ item, onDone }) {
  const { speak } = useHebrewTTS();
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="floaty text-8xl">{item.emoji}</div>
      <h2 className="text-2xl font-extrabold text-navy-800">{strip(item.title)}</h2>
      <div className="rounded-2xl bg-white p-4 text-lg leading-relaxed text-navy-700 shadow">{item.text}</div>
      <button type="button" onClick={() => { tapSound(); speak(item.speechText); }} className="tap rounded-full bg-sky-100 px-6 py-3 text-lg font-bold text-sky-700">▶ שומעים שוב</button>
      <button type="button" onClick={() => onDone({ auto: null, attempts: 0 })} className="tap rounded-2xl bg-mint-400 px-10 py-3 text-xl font-bold text-white shadow-md active:scale-95">שמענו, ממשיכים ➜</button>
    </div>
  );
}

// mode: 'assessment' | 'practice'. Render with key={item.id} so state resets per item.
export default function ItemPlayer({ item, mode = 'assessment', hintBoost = false, onDone }) {
  const { speakAuto } = useHebrewTTS();
  useEffect(() => { const t = setTimeout(() => speakAuto(item.speechText), 350); return () => clearTimeout(t); }, [item.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const Body = { choice: ChoiceItem, clap: ClapItem, sequence: SequenceItem, listen: ListenItem }[item.kind];
  return (
    <div>
      <ScriptBox />
      <div className="mb-4 flex justify-center"><ReadAgainButton text={item.speechText} /></div>
      {Body && <Body item={item} mode={mode} hintBoost={hintBoost} onDone={onDone} />}
    </div>
  );
}
