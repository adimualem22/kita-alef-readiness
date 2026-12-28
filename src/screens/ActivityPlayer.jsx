import React, { useEffect, useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import * as db from '../utils/storageDB.js';
import { RestButton, RestGate } from '../components/Rest.jsx';
import PathStrip from '../components/PathStrip.jsx';
import { SKILLS } from '../data/assessmentData.js';
import Companion from '../components/Companion.jsx';
import IntroCard from '../components/IntroCard.jsx';
import { getActivityIntro } from '../data/introData.js';
import { useApp } from '../context/AppContext.jsx';
import { DOMAINS } from '../data/assessmentData.js';
import { PRACTICE_RATINGS } from '../data/practiceLabels.js';
import ItemPlayer from '../components/ItemPlayer.jsx';
import ScriptBox from '../components/ScriptBox.jsx';
import ReadAgainButton from '../components/ReadAgainButton.jsx';
import PhotoCapture from '../components/PhotoCapture.jsx';
import CountdownTimer from '../components/CountdownTimer.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { successChime, sparkle, tapSound } from '../utils/sfx.js';

function Done({ activity, photo, onSaved }) {
  const { addPracticeLog } = useApp();
  const [saved, setSaved] = useState(false);
  useEffect(() => { successChime(); setTimeout(sparkle, 400); }, []);
  const rate = async (rating) => { tapSound(); await addPracticeLog({ activity, rating, photo }); setSaved(true); setTimeout(sparkle, 100); };
  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <div className="pop text-8xl">{saved ? '⭐' : '🎉'}</div>
      <h2 className="text-3xl font-extrabold text-navy-800">{saved ? 'קיבלתם כוכב!' : 'כל הכבוד! סיימנו!'}</h2>
      {!saved ? (
        <div className="w-full rounded-2xl bg-navy-700 p-3 text-white">
          <p className="mb-2 text-sm">הורה: איך הלך?</p>
          <div className="grid grid-cols-3 gap-2">
            {PRACTICE_RATINGS.map((r) => (
              <button key={r.id} type="button" onClick={() => rate(r.id)} className="tap rounded-xl bg-navy-600 px-1 py-3 text-sm font-bold active:bg-mint-400"><div className="text-2xl">{r.emoji}</div>{r.label}</button>
            ))}
          </div>
        </div>
      ) : (
        <button type="button" onClick={onSaved} className="tap rounded-2xl bg-mint-400 px-10 py-3 text-xl font-bold text-white shadow-md">חזרה למשימות</button>
      )}
    </div>
  );
}

function GameBody({ activity, startIndex, onStep, onFinish }) {
  const [i, setI] = useState(startIndex || 0);
  const items = activity.game.items;
  const advance = (n) => { setI(n); onStep(n); db.setMeta('practiceDraft', { activityId: activity.id, itemIndex: n }).catch(() => {}); };
  return (
    <>
      <PathStrip step={i} total={items.length} area={SKILLS[activity.skill]?.area} />
      <ItemPlayer key={items[i].id} item={items[i]} mode="practice" hintBoost={!!activity.hintBoost}
        onDone={() => { if (i + 1 >= items.length) onFinish(); else advance(i + 1); }} />
    </>
  );
}

function MissionBody({ activity, onFinish, photo, setPhoto }) {
  const [checked, setChecked] = useState([]);
  const [card, setCard] = useState(0);
  const cards = activity.cards || [];
  return (
    <div className="flex flex-col gap-4">
      {activity.parentScript && (
        <div className="rounded-2xl border-2 border-navy-100 bg-white p-3 text-right">
          <div className="mb-1 text-sm font-bold text-navy-600">💬 להורה</div>
          <p className="leading-relaxed text-navy-700">{activity.parentScript}</p>
        </div>
      )}
      {!!activity.steps?.length && (
        <ol className="flex flex-col gap-2">
          {activity.steps.map((s, i) => (
            <li key={i}>
              <button type="button" onClick={() => { if (activity.checklist) { tapSound(); setChecked(checked.includes(i) ? checked.filter((x) => x !== i) : [...checked, i]); } }}
                className={`tap flex w-full items-center gap-3 rounded-2xl p-3 text-right shadow ${checked.includes(i) ? 'bg-mint-100' : 'bg-white'}`}>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 text-lg font-bold text-sky-700">{checked.includes(i) ? '✔' : i + 1}</span>
                <span className="text-lg font-medium text-navy-800">{s}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {cards.length > 0 && (
        <div className="rounded-3xl bg-sun-100 p-5 text-center shadow">
          <p className="min-h-[5rem] text-2xl font-extrabold leading-snug text-navy-800">{cards[card]}</p>
          <div className="mt-3 flex justify-center gap-3">
            <button type="button" onClick={() => setCard((card + cards.length - 1) % cards.length)} className="tap rounded-xl bg-white px-4 py-2 font-bold">קלף קודם</button>
            <button type="button" onClick={() => { tapSound(); setCard((card + 1) % cards.length); }} className="tap rounded-xl bg-sun-500 px-4 py-2 font-bold text-white">קלף הבא</button>
          </div>
        </div>
      )}
      {activity.timerSeconds && <CountdownTimer seconds={activity.timerSeconds} />}
      {activity.photo && (
        <div>
          <p className="mb-2 text-center text-sm text-navy-600">אפשר לצלם את העבודה לתיק העבודות (רשות)</p>
          <PhotoCapture photo={photo} onChange={setPhoto} label="צילום לתיק העבודות" />
        </div>
      )}
      <button type="button" onClick={onFinish} className="tap mx-auto rounded-2xl bg-mint-400 px-10 py-3 text-xl font-bold text-white shadow-md active:scale-95">סיימנו! 🎉</button>
    </div>
  );
}

export default function ActivityPlayer({ activity, onClose, onHome }) {
  const { speakAuto, stop } = useHebrewTTS();
  const [finished, setFinished] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [startIndex, setStartIndex] = useState(0);
  const [showIntro, setShowIntro] = useState(true);
  const isGame = activity.kind === 'game' && activity.game?.items?.length;

  useEffect(() => {
    let alive = true;
    db.getMeta('practiceDraft').then((d) => {
      if (!alive) return;
      if (d && d.activityId === activity.id && d.itemIndex > 0 && isGame) { setStartIndex(d.itemIndex); setShowIntro(false); }
      setLoaded(true);
    }).catch(() => alive && setLoaded(true));
    return () => { alive = false; stop(); };
  }, [activity.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!loaded || showIntro || isGame) return undefined;
    const t = setTimeout(() => speakAuto(activity.speechText), 350);
    return () => clearTimeout(t);
  }, [loaded, showIntro]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => { setFinished(true); db.setMeta('practiceDraft', null).catch(() => {}); };
  useBack(true, () => { stop(); onClose(); });
  const dom = DOMAINS[activity.domain];
  return (
    <RestGate><div className="child-zone fixed inset-0 z-40 flex flex-col bg-[#fff6ee]">
      <header className="border-b border-sun-200 bg-sun-100 px-3 py-2">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => { stop(); onHome(); }} className="tap rounded-xl bg-white px-3 py-2 text-sm font-bold text-navy-700 shadow">🏠 חזרה להתחלה</button>
          <button type="button" onClick={() => { stop(); onClose(); }} className="tap flex-1 rounded-xl bg-white px-2 py-2 text-xs font-bold text-navy-700 shadow">⏸ שמור וצא להפסקה</button>
          {isGame && !finished && <RestButton className="rounded-xl bg-white px-3 text-2xl shadow" />}
          <span className="rounded-full px-2 py-1 text-xs font-bold text-white" style={{ background: dom.color }}>{dom.short}</span>
        </div>
        <div className="mt-1 truncate text-center text-sm font-bold text-navy-700">{activity.icon} {activity.title}</div>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 overflow-y-auto px-4 py-4">
        {(!isGame || showIntro || finished) && <Companion size={56} className="mb-2" />}
        {!loaded ? null : finished ? <Done activity={activity} photo={photo} onSaved={onClose} /> : showIntro ? (
          <IntroCard key={activity.id} intro={getActivityIntro(activity)} onStart={() => setShowIntro(false)} />
        ) : (
          <>
            {!isGame && (<><ScriptBox /><div className="mb-4 flex justify-center"><ReadAgainButton text={activity.speechText} /></div></>)}
            {isGame
              ? (<><p className="mb-3 rounded-2xl bg-white p-3 text-center text-sm text-navy-700 shadow">💬 {activity.parentScript}</p><GameBody activity={activity} startIndex={startIndex} onStep={setStartIndex} onFinish={finish} /></>)
              : <MissionBody activity={activity} photo={photo} setPhoto={setPhoto} onFinish={finish} />}
          </>
        )}
      </main>
    </div></RestGate>
  );
}
