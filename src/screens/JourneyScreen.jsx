import React, { useEffect, useMemo, useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { useApp } from '../context/AppContext.jsx';
import { getAssessmentTasks } from '../data/assessmentData.js';
import FactoryResetModal from '../components/FactoryResetModal.jsx';
import AssessmentRunner from './AssessmentRunner.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { updateIfSafe } from '../utils/appUpdate.js';
import { tapSound } from '../utils/sfx.js';
import CharacterPicker from '../components/CharacterPicker.jsx';
import Collection from '../components/Collection.jsx';
import CalmTv from '../components/CalmTv.jsx';
import JourneyMap from '../components/JourneyMap.jsx';
import RewardWatcher from '../components/RewardWatcher.jsx';
import { getCharacter, isCharacter } from '../data/characters.js';
import StickerCelebration from '../components/StickerCelebration.jsx';
import { totalStars, streakDays } from '../utils/rewards.js';

// Where the animal stood when the map was last on screen, so it walks on from there.
let lastStop = null;

export default function JourneyScreen({ goParent, goAlbum }) {
  const { runs, logs, startRun, finishRun, discardRun, profile, saveProfile } = useApp();
  const [picking, setPicking] = useState(false);
  const [collection, setCollection] = useState(false);
  const ch = getCharacter(profile?.character);
  const [confirmReset, setConfirmReset] = useState(false);
  const [factory, setFactory] = useState(false);
  const { speak } = useHebrewTTS();
  const [running, setRunning] = useState(null); // { runId, index }
  const [resting, setResting] = useState(false);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const active = runs.find((r) => r.status === 'in_progress');
  const lastDone = [...runs].reverse().find((r) => r.status === 'completed');
  // Before a journey starts the map already shows the item set that startRun() will use.
  const version = active ? active.itemSetVersion : lastDone?.itemSetVersion === 'A' ? 'B' : 'A';
  const tasks = useMemo(() => getAssessmentTasks(version), [version]);
  const doneCount = tasks.filter((t) => active?.taskResults[t.id]?.done).length;
  if (!active) lastStop = null; // new, finished, reset or restored journeys start at the first stop
  const stars = totalStars(runs, logs);
  const streak = streakDays(logs);
  const allDone = active && doneCount === tasks.length;

  useBack(picking && isCharacter(profile?.character), () => setPicking(false));
  useEffect(() => { if (!running && !resting) updateIfSafe(); }, [running, resting]);
  useBack(collection, () => setCollection(false));
  useBack(finished, () => setFinished(false));
  useBack(confirmReset, () => setConfirmReset(false), 3);

  // Profiles from before the dinosaurs hold an animal that is gone: the child chooses again.
  const chosen = isCharacter(profile?.character);
  if (!chosen || picking) {
    return <CharacterPicker current={profile?.character} onCancel={chosen ? () => setPicking(false) : null}
      onChoose={async (id) => { await saveProfile({ ...profile, character: id }); setPicking(false); }} />;
  }
  if (collection) return <Collection onClose={() => setCollection(false)} onChangeAnimal={() => { setCollection(false); setPicking(true); }} />;
  if (resting) return <div className="child-zone"><CalmTv back="חוזרים למפה" onBack={() => setResting(false)} /></div>;
  if (running) return <AssessmentRunner runId={running.runId} startIndex={running.index} onExit={() => { lastStop = running.index; setRunning(null); }} />;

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
    await finishRun(active.id); lastStop = null;
    setBusy(false); setFinished(true);
  };

  const isDone = (i) => { const r = active?.taskResults[tasks[i].id]; return !!(r?.done && !r.skipped); };
  const isOpen = (i) => !active?.taskResults[tasks[i].id]?.done;
  // Next stop: the first open one after the last visited stop, otherwise any open one, otherwise the school.
  const order = tasks.map((_, i) => i).filter(isOpen);
  const target = order.find((i) => i >= (lastStop ?? 0)) ?? order[0] ?? tasks.length;

  return (
    <div data-map className="child-zone mx-auto max-w-lg pb-20">
      <StickerCelebration goAlbum={goAlbum} />
      <header className="sticky top-0 z-20 flex items-center gap-2 bg-white/90 px-3 py-2 shadow backdrop-blur">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold leading-tight text-navy-800">המסע של ה{ch.name}</h1>
          <p className="truncate text-sm text-navy-600">שלום {profile?.firstName}! 👋{streak > 1 ? ` 🔥 ${streak} ימים ברצף` : ''}</p>
        </div>
        <button type="button" onClick={() => { tapSound(); setCollection(true); }} className="tap rounded-2xl bg-sky-100 px-3 text-sm font-extrabold text-navy-700" aria-label="האוסף שלי">🎩 האוסף</button>
        <button type="button" onClick={goAlbum} className="tap rounded-2xl bg-sun-200 px-3 text-lg font-extrabold text-amber-800" aria-label={`${stars} כוכבים, לאלבום המדבקות`}>⭐ {stars}</button>
      </header>

      <JourneyMap key={version} tasks={tasks} isDone={isDone} from={lastStop} target={target} profile={profile}
        onArrive={(i) => { lastStop = i; }} onOpen={begin} />

      <div className="pointer-events-none fixed inset-x-0 bottom-[5.6rem] z-20 px-6">
        <div className="mx-auto mb-2 flex max-w-md justify-end"><button type="button" aria-label="פינת הרוגע" onClick={() => { tapSound(); setResting(true); }} className="tap pointer-events-auto h-14 w-14 rounded-full bg-white text-3xl shadow-lg">📺</button></div>
        <button type="button" disabled={busy}
          onClick={() => { if (allDone) { finish(); return; } if (!active) speak(`בּוֹאוּ נֵצֵא לַמַּסָּע עִם ${ch.nameN}!`); begin(target); }}
          className={`tap pointer-events-auto mx-auto block w-full max-w-md truncate rounded-full px-5 py-3 text-xl font-extrabold text-white shadow-lg active:scale-95 ${allDone ? 'bg-mint-500' : 'bg-sun-500'}`}>
          {busy ? 'רגע…' : allDone ? '🎉 סיום המסע' : !active ? 'יוצאים למסע! 🚀' : `▶ ${tasks[target].title}`}
        </button>
      </div>

      {active && (
        <div className="px-4 pt-4">
          <div className="mt-2 flex flex-col gap-2 text-sm">
            <button type="button" onClick={() => { lastStop = 0; begin(0); }} className="tap rounded-xl bg-white py-2 font-bold text-navy-700 shadow">↩️ חזרה לצעד הראשון (התשובות נשמרות)</button>
            {!confirmReset ? (
              <button type="button" onClick={() => setConfirmReset(true)} className="tap rounded-xl bg-white py-2 font-bold text-slate-500 shadow">🔄 התחלה מחדש מאפס</button>
            ) : (
              <div className="rounded-xl bg-orange-50 p-3 text-center">
                <p className="mb-2 font-bold text-orange-800">למחוק את המסע הנוכחי (כולל התשובות והתמונות שלו) ולהתחיל נקי?</p>
                <div className="flex justify-center gap-2">
                  <button type="button" onClick={async () => { await discardRun(active.id); lastStop = null; setConfirmReset(false); }} className="tap rounded-xl bg-orange-500 px-4 py-2 font-bold text-white">כן, למחוק ולהתחיל מחדש</button>
                  <button type="button" onClick={() => setConfirmReset(false)} className="tap rounded-xl bg-white px-4 py-2 font-bold text-navy-700">ביטול</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <div className="mt-8 text-center">
        <button type="button" onClick={() => setFactory(true)} className="rounded-lg px-3 py-2 text-xs text-slate-400 underline">🗑️ איפוס מלא והתחלה מחדש מאפס</button>
      </div>
      {factory && <FactoryResetModal onClose={() => setFactory(false)} />}
      <RewardWatcher />
    </div>
  );
}
