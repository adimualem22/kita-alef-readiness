import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { getAssessmentTasks, AREAS, AREA_ORDER } from '../data/assessmentData.js';
import FactoryResetModal from '../components/FactoryResetModal.jsx';
import AssessmentRunner from './AssessmentRunner.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound } from '../utils/sfx.js';
import CharacterPicker from '../components/CharacterPicker.jsx';
import Collection from '../components/Collection.jsx';
import Companion from '../components/Companion.jsx';
import RewardWatcher from '../components/RewardWatcher.jsx';
import { getCharacter, LANDS } from '../data/characters.js';

let lastPct = null; // remembered between visits so the animal visibly runs to its new spot

function Track({ tasks, active, ch }) {
  const total = tasks.length || 1;
  const done = tasks.filter((t) => active?.taskResults[t.id]?.done).length;
  const pct = Math.min(100, (done / total) * 100);
  const [pos, setPos] = useState(lastPct ?? pct);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (lastPct != null && lastPct !== pct) {
      setMoving(true);
      const a = setTimeout(() => setPos(pct), 150);
      const b = setTimeout(() => setMoving(false), 1700);
      lastPct = pct;
      return () => { clearTimeout(a); clearTimeout(b); };
    }
    lastPct = pct; setPos(pct); return undefined;
  }, [pct]);
  const marks = AREA_ORDER.map((a) => {
    const idx = tasks.map((t, i) => (t.area === a ? i : -1)).filter((i) => i >= 0);
    return idx.length ? { a, at: (idx[0] / total) * 100 } : null;
  }).filter(Boolean);
  return (
    <div className="relative mb-3 h-20 overflow-hidden rounded-3xl bg-gradient-to-b from-sky-200 to-emerald-100 shadow" aria-label={`ההתקדמות במסע: ${done} מתוך ${total}`}>
      <div className="absolute bottom-3 left-12 right-4 h-2 rounded-full bg-white/70" />
      <div className="absolute bottom-3 right-4 h-2 rounded-full bg-sun-400 transition-all duration-[1400ms] ease-in-out" style={{ width: `calc((100% - 4rem) * ${pos / 100})` }} />
      {marks.map((m) => (
        <span key={m.a} className="absolute top-1 text-2xl" style={{ right: `calc(1rem + (100% - 4rem) * ${m.at / 100})`, transform: 'translateX(50%)' }} title={LANDS[m.a].name}>{LANDS[m.a].icon}</span>
      ))}
      <span className="absolute bottom-2 left-2 text-4xl">🏫</span>
      <span className={`absolute bottom-3 text-4xl leading-none transition-all duration-[1400ms] ease-in-out ${moving ? 'animal-run' : 'animal-idle'}`}
        style={{ right: `calc(1rem + (100% - 4rem) * ${pos / 100})`, transform: 'translateX(50%)' }}>{ch.emoji}</span>
    </div>
  );
}

export default function JourneyScreen({ goParent }) {
  const { runs, logs, startRun, finishRun, discardRun, profile, stars, saveProfile } = useApp();
  const [picking, setPicking] = useState(false);
  const [collection, setCollection] = useState(false);
  const ch = getCharacter(profile?.character);
  const [confirmReset, setConfirmReset] = useState(false);
  const [factory, setFactory] = useState(false);
  const { speak } = useHebrewTTS();
  const [running, setRunning] = useState(null); // { runId, index }
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = runs.find((r) => r.status === 'in_progress');
  const lastDone = [...runs].reverse().find((r) => r.status === 'completed');
  const tasks = active ? getAssessmentTasks(active.itemSetVersion) : [];
  const doneCount = tasks.filter((t) => active?.taskResults[t.id]?.done).length;
  const allDone = active && doneCount === tasks.length;

  if (!profile?.character || picking) {
    return <CharacterPicker current={profile?.character} onCancel={profile?.character ? () => setPicking(false) : null}
      onChoose={async (id) => { await saveProfile({ ...profile, character: id }); setPicking(false); }} />;
  }
  if (collection) return <Collection onClose={() => setCollection(false)} onChangeAnimal={() => { setCollection(false); setPicking(true); }} />;
  if (running) return <AssessmentRunner runId={running.runId} startIndex={running.index} onExit={() => setRunning(null)} />;

  if (finished) {
    return (
      <div className="child-zone flex flex-col items-center gap-5 px-6 py-12 text-center">
        <div className="pop text-9xl">🎉</div>
        <h1 className="text-3xl font-extrabold text-navy-800">סיימנו את המסע!</h1>
        <p className="text-lg text-navy-600">כל הכבוד! עכשיו אפשר ללכת למשימות שלי ולאסוף עוד כוכבים ⭐</p>
        <p className="rounded-2xl bg-white p-4 text-navy-700 shadow">להורים: התוצאות והדוח נמצאים באזור ההורים. מומלץ לייצא גיבוי (הגדרות ← ייצוא גיבוי מלא).</p>
        <button type="button" onClick={() => { setFinished(false); goParent(); }} className="tap rounded-xl bg-navy-700 px-6 py-3 font-bold text-white">לאזור ההורים</button>
        <RewardWatcher />
      </div>
    );
  }

  const begin = async (idx) => {
    tapSound();
    let run = active;
    if (!run) run = await startRun();
    setRunning({ runId: run.id, index: idx });
  };

  const finish = async () => {
    setBusy(true);
    await finishRun(active.id);
    setBusy(false); setFinished(true);
  };

  const firstOpen = tasks.findIndex((t) => !active?.taskResults[t.id]?.done);

  return (
    <div className="child-zone mx-auto max-w-lg px-4 pb-6 pt-4">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-end gap-2">
          <div className="pt-4"><Companion size={52} /></div>
          <div>
            <h1 className="text-2xl font-extrabold text-navy-800">המסע של {ch.name}</h1>
            <p className="text-navy-600">שלום {profile?.firstName}! 👋</p>
          </div>
        </div>
        <button type="button" onClick={() => { tapSound(); setCollection(true); }} className="tap flex flex-col items-center rounded-2xl bg-sun-200 px-3 py-1 font-extrabold text-amber-800 shadow" aria-label="האוסף שלי">
          <span className="text-lg">⭐ {stars}</span><span className="text-xs">🎒 האוסף שלי</span>
        </button>
      </header>
      <Track tasks={tasks} active={active} ch={ch} />

      {!active && (
        <div className="rounded-3xl bg-gradient-to-b from-sky-200 to-sky-100 p-6 text-center shadow">
          <div className="floaty mb-2 text-8xl">{ch.emoji}</div>
          <h2 className="mb-2 text-2xl font-extrabold text-navy-800">{lastDone ? 'מסע חדש מחכה לנו!' : 'מוכנים להתחיל?'}</h2>
          <p className="mb-4 text-navy-600">{lastDone ? `זהו מסע מספר ${runs.length + 1} – עם משימות וסיפורים חדשים.` : 'נשחק, נקשיב, נצייר ונספור. אפשר להפסיק להפסקה בכל רגע.'}</p>
          <button type="button" onClick={() => { speak(`בּוֹאוּ נֵצֵא לַמַּסָּע עִם ${ch.nameN}!`); begin(0); }}
            className="tap rounded-full bg-sun-500 px-10 py-4 text-2xl font-extrabold text-white shadow-lg active:scale-95">יוצאים למסע! 🚀</button>
        </div>
      )}

      {active && (
        <>
          <button type="button" onClick={() => begin(firstOpen < 0 ? 0 : firstOpen)}
            className="tap mb-4 w-full rounded-3xl bg-sun-500 py-4 text-2xl font-extrabold text-white shadow-lg active:scale-95">▶ ממשיכים במסע</button>
          {AREA_ORDER.map((a) => {
            const list = tasks.map((t, i) => ({ t, i })).filter((x) => x.t.area === a);
            return (
              <section key={a} className={`mb-3 rounded-3xl bg-gradient-to-b ${LANDS[a].bg} p-3 shadow`}>
                <h2 className="mb-2 flex items-center gap-2 text-lg font-extrabold text-navy-800"><span className="text-2xl">{LANDS[a].icon}</span>{LANDS[a].name}<span className="text-xs font-medium text-navy-600">· {AREAS[a].label}</span></h2>
                <div className="flex flex-wrap gap-2">
                  {list.map(({ t, i }) => {
                    const r = active.taskResults[t.id];
                    const done = r?.done && !r.skipped;
                    return (
                      <button key={t.id} type="button" onClick={() => begin(i)} aria-label={t.title}
                        className={`tap flex h-14 w-14 items-center justify-center rounded-full border-4 text-2xl shadow ${done ? 'border-sun-400 bg-sun-100' : i === firstOpen ? 'glow border-sky-400 bg-sky-50' : 'border-slate-200 bg-slate-50'}`}>
                        {done ? '⭐' : t.kind === 'questionnaire' ? '🔒' : i === firstOpen ? ch.emoji : t.icon}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <div className="mt-2 flex flex-col gap-2 text-sm">
            <button type="button" onClick={() => begin(0)} className="tap rounded-xl bg-white py-2 font-bold text-navy-700 shadow">↩️ חזרה לצעד הראשון (התשובות נשמרות)</button>
            {!confirmReset ? (
              <button type="button" onClick={() => setConfirmReset(true)} className="tap rounded-xl bg-white py-2 font-bold text-slate-500 shadow">🔄 התחלה מחדש מאפס</button>
            ) : (
              <div className="rounded-xl bg-orange-50 p-3 text-center">
                <p className="mb-2 font-bold text-orange-800">למחוק את המסע הנוכחי (כולל התשובות והתמונות שלו) ולהתחיל נקי?</p>
                <div className="flex justify-center gap-2">
                  <button type="button" onClick={async () => { await discardRun(active.id); setConfirmReset(false); }} className="tap rounded-xl bg-orange-500 px-4 py-2 font-bold text-white">כן, למחוק ולהתחיל מחדש</button>
                  <button type="button" onClick={() => setConfirmReset(false)} className="tap rounded-xl bg-white px-4 py-2 font-bold text-navy-700">ביטול</button>
                </div>
              </div>
            )}
          </div>
          {allDone && (
            <button type="button" disabled={busy} onClick={finish} className="tap mt-2 w-full rounded-3xl bg-mint-400 py-4 text-2xl font-extrabold text-white shadow-lg">
              {busy ? 'רגע…' : '🎉 סיום המסע'}
            </button>
          )}
        </>
      )}
      <div className="mt-8 text-center">
        <button type="button" onClick={() => setFactory(true)} className="rounded-lg px-3 py-2 text-xs text-slate-400 underline">🗑️ איפוס מלא והתחלה מחדש מאפס</button>
      </div>
      {factory && <FactoryResetModal onClose={() => setFactory(false)} />}
      <RewardWatcher />
    </div>
  );
}
