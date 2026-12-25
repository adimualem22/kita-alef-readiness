import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { getAssessmentTasks, AREAS, AREA_ORDER } from '../data/assessmentData.js';
import FactoryResetModal from '../components/FactoryResetModal.jsx';
import AssessmentRunner from './AssessmentRunner.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound } from '../utils/sfx.js';
import Logo from '../components/Logo.jsx';
import StickerCelebration from '../components/StickerCelebration.jsx';
import { totalStars, streakDays } from '../utils/rewards.js';

export default function JourneyScreen({ goParent, goAlbum }) {
  const { runs, logs, startRun, finishRun, discardRun, profile } = useApp();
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
  const stars = totalStars(runs, logs);
  const streak = streakDays(logs);
  const allDone = active && doneCount === tasks.length;

  if (running) return <AssessmentRunner runId={running.runId} startIndex={running.index} onExit={() => setRunning(null)} />;

  if (finished) {
    return (
      <div className="child-zone flex flex-col items-center gap-5 px-6 py-12 text-center">
        <div className="pop text-9xl">🎉</div>
        <h1 className="text-3xl font-extrabold text-navy-800">סיימנו את המסע!</h1>
        <p className="text-lg text-navy-600">כל הכבוד! עכשיו אפשר ללכת למשימות שלי ולאסוף עוד כוכבים ⭐</p>
        <p className="rounded-2xl bg-white p-4 text-navy-700 shadow">להורים: התוצאות והדוח נמצאים באזור ההורים. מומלץ לייצא גיבוי (הגדרות ← ייצוא גיבוי מלא).</p>
        <button type="button" onClick={() => { setFinished(false); goParent(); }} className="tap rounded-xl bg-navy-700 px-6 py-3 font-bold text-white">לאזור ההורים</button>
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
      <StickerCelebration goAlbum={goAlbum} />
      <header className="mb-4 flex items-center gap-3">
        <Logo size={56} className="shrink-0 drop-shadow" />
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold leading-tight text-navy-800">המסע לכיתה א׳</h1>
          <p className="text-navy-600">שלום {profile?.firstName}! 👋{streak > 1 ? ` 🔥 ${streak} ימים ברצף` : ''}</p>
        </div>
        <button type="button" onClick={goAlbum} className="rounded-2xl bg-sun-200 px-4 py-2 text-xl font-extrabold text-amber-800" aria-label={`${stars} כוכבים, לאלבום המדבקות`}>⭐ {stars}</button>
      </header>

      {!active && (
        <div className="rounded-[2rem] bg-gradient-to-b from-sky-200 via-sky-100 to-white p-6 text-center shadow">
          <div className="floaty mb-2 text-8xl">🗺️</div>
          <h2 className="mb-2 text-2xl font-extrabold text-navy-800">{lastDone ? 'מסע חדש מחכה לנו!' : 'מוכנים להתחיל?'}</h2>
          <p className="mb-4 text-navy-600">{lastDone ? `זהו מסע מספר ${runs.length + 1} – עם משימות וסיפורים חדשים.` : 'נשחק, נקשיב, נצייר ונספור. אפשר להפסיק להפסקה בכל רגע.'}</p>
          <button type="button" onClick={() => { speak('בּוֹאוּ נֵצֵא לַמַּסָּע שֶׁלָּנוּ לְכִתָּה אָלֶף!'); begin(0); }}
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
              <section key={a} className="mb-3 rounded-3xl bg-white p-3 shadow">
                <h2 className="mb-2 flex items-center gap-2 text-lg font-extrabold text-navy-800"><span className="text-2xl">{AREAS[a].icon}</span>{AREAS[a].label}</h2>
                <div className="flex flex-wrap gap-2">
                  {list.map(({ t, i }) => {
                    const r = active.taskResults[t.id];
                    const done = r?.done && !r.skipped;
                    return (
                      <button key={t.id} type="button" onClick={() => begin(i)} aria-label={t.title}
                        className={`tap flex h-14 w-14 items-center justify-center rounded-full border-4 text-2xl shadow ${done ? 'border-sun-400 bg-sun-100' : i === firstOpen ? 'glow border-sky-400 bg-sky-50' : 'border-slate-200 bg-slate-50'}`}>
                        {done ? '⭐' : t.kind === 'questionnaire' ? '🔒' : t.icon}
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
    </div>
  );
}
