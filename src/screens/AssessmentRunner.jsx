import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { useApp } from '../context/AppContext.jsx';
import { getAssessmentTasks, LESSONS, AREAS } from '../data/assessmentData.js';
import ItemPlayer from '../components/ItemPlayer.jsx';
import LetterLesson from '../components/LetterLesson.jsx';
import SandLesson from '../components/SandLesson.jsx';
import VolcanoGame from '../components/VolcanoGame.jsx';
import BoatGame from '../components/play/BoatGame.jsx';
import { PLAY } from '../components/play/index.js';
import { RestButton, RestGate } from '../components/Rest.jsx';
import WriteLesson, { WRITE_ROUNDS } from '../components/WriteLesson.jsx';
import DrumGame from '../components/DrumGame.jsx';
import FeedGame from '../components/FeedGame.jsx';
import RhymeNest from '../components/RhymeNest.jsx';
import ParentBar from '../components/ParentBar.jsx';
import ParentGate from '../components/ParentGate.jsx';
import PathStrip from '../components/PathStrip.jsx';
import Companion from '../components/Companion.jsx';
import { emitCompanion } from '../utils/companion.js';
import { LANDS } from '../data/characters.js';
import IntroCard from '../components/IntroCard.jsx';
import { LandCard } from '../components/StoryCards.jsx';
import { getIntro, introKeyForTask } from '../data/introData.js';
import { LetterBoardTask, AlphabetTask, RoomTask, ParentOnlyTask, PaperTask, ObservationTask, QuestionnaireTask, ParentScript, NextButton } from '../components/AssessmentTasks.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { successChime, sparkle } from '../utils/sfx.js';

export default function AssessmentRunner({ runId, startIndex, onExit }) {
  const { runs, patchRun } = useApp();
  const run = runs.find((r) => r.id === runId);
  const tasks = useMemo(() => getAssessmentTasks(run.itemSetVersion), [run.itemSetVersion]);
  const { stop } = useHebrewTTS();
  const [taskIndex] = useState(startIndex ?? 0);
  const task = tasks[taskIndex];
  const result = run.taskResults[task?.id] || {};
  // Matched by task id, so changing the order of the stops never resumes the wrong task mid-way.
  const resumeAt = (t) => (run.cursor?.taskId === t.id ? run.cursor.itemIndex || 0 : 0);
  const lesson = LESSONS.includes(task.kind);
  const [startStep] = useState(() => (result.done ? 0 : result.data?.step || 0));
  const [lessonStep, setLessonStep] = useState(startStep);
  const needsIntro = (t, r) => t.kind !== 'questionnaire' && !!getIntro(introKeyForTask(t), run.itemSetVersion)
    && !(r && (r.done || r.items?.length || r.data || r.rating != null)) && !run.paperStationPhotos[t.id];
  const [showIntro, setShowIntro] = useState(() => needsIntro(task, result) && !resumeAt(task));
  // A land story card appears when the journey enters a new child-facing land (never mid-task).
  const needsLand = (ti) => {
    const t = tasks[ti]; const prev = tasks[ti - 1];
    const r = run.taskResults[t.id];
    return ['literacy', 'math', 'motor'].includes(t.area) && (!prev || prev.area !== t.area) && !(r && (r.done || r.items?.length || r.data))
      && !resumeAt(t);
  };
  const [showLand, setShowLand] = useState(() => needsLand(taskIndex));
  const [replay] = useState(!!result.done); // playing a finished stop again changes no results
  const [itemIndex, setItemIndex] = useState(() => (result.done ? 0 : resumeAt(task)));

  const setCursor = (ti, ii) => patchRun(run.id, (r) => ({ ...r, cursor: { taskIndex: ti, taskId: tasks[ti].id, itemIndex: ii } }));
  const updateResult = (patch) => patchRun(run.id, (r) => ({ ...r, taskResults: { ...r.taskResults, [task.id]: { ...(r.taskResults[task.id] || {}), ...patch } } }));

  // Every finished stop goes back to the map, so the child sees the animal walk to the next place.
  const next = () => { stop(); setCursor(taskIndex + 1 < tasks.length ? taskIndex + 1 : 0, 0); onExit(); };
  const skip = () => { updateResult({ skipped: true, done: true }); next(); };
  const complete = () => { emitCompanion('cheer'); successChime(); sparkle(); updateResult({ done: true }); };

  const onItemDone = (res, itemIndex) => {
    const items = [...(result.items || [])];
    items[itemIndex] = { auto: res.auto, attempts: res.attempts };
    const last = itemIndex >= task.items.length - 1;
    patchRun(run.id, (r) => ({
      ...r,
      cursor: { taskIndex, taskId: task.id, itemIndex: last ? 0 : itemIndex + 1 },
      taskResults: { ...r.taskResults, [task.id]: { ...(r.taskResults[task.id] || {}), items, done: last ? true : false } },
    }));
    if (last) { emitCompanion('cheer'); successChime(); sparkle(); } else setItemIndex(itemIndex + 1);
  };

  const area = AREAS[task.area];
  const landCard = showLand;
  const intro = !landCard && showIntro && task.kind !== 'questionnaire' ? getIntro(introKeyForTask(task), run.itemSetVersion) : null;
  const showBar = !intro && !landCard && ['items', 'letterBoard', 'alphabet', 'room', 'parentOnly', 'paper'].includes(task.kind);
  const canContinue = result.rating != null;
  const key = task.kind === 'questionnaire' ? (task.id === 'emotionalQ' ? 'emotional' : 'social') : null;

  useBack(true, () => { stop(); onExit(); });
  const mainRef = useRef(null);
  useEffect(() => { mainRef.current?.scrollTo?.(0, 0); }, [showLand, showIntro, itemIndex]);

  const body = () => {
    if (landCard) return <LandCard key={task.area} area={task.area} onGo={() => setShowLand(false)} />;
    if (intro) return <IntroCard key={task.id} intro={intro} onStart={() => setShowIntro(false)} />;
    if (task.kind === 'items') {
      const Painted = { rhyme: RhymeNest, counting: FeedGame, syllables: DrumGame, openingSound: BoatGame, closingSound: BoatGame }[task.skill];
      if (Painted) {
        return <Painted items={task.items} end={task.skill === 'closingSound'} start={itemIndex} onItem={replay ? undefined : onItemDone} onDone={next} onSkip={replay ? next : skip} onExit={() => { stop(); onExit(); }} />;
      }
      if (result.done) {
        return (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <div className="pop text-8xl">🌟</div>
            <h2 className="text-3xl font-extrabold text-navy-800">כל הכבוד! סיימנו!</h2>
            <p className="text-lg text-navy-600">התאמצת מאוד ואנחנו גאים בך 💛</p>
            <NextButton onClick={next} />
          </div>
        );
      }
      const item = task.items[itemIndex];
      return (
        <>
          <ParentScript text={itemIndex === 0 ? task.parentScript : null} />
          <ItemPlayer key={item.id} item={item} mode="assessment" onDone={(res) => onItemDone(res, itemIndex)} />
        </>
      );
    }
    if (lesson) {
      const Lesson = { learn: LetterLesson, sand: SandLesson, write: WriteLesson, calm: VolcanoGame, play: PLAY[task.game] }[task.kind];
      return <Lesson onExit={() => { stop(); onExit(); }} onSkip={skip} letters={task.letters} start={lessonStep} onDone={() => { complete(); next(); }}
        onStep={(step) => { setLessonStep(step); updateResult({ data: { step } }); }} />;
    }
    if (task.kind === 'letterBoard') return <LetterBoardTask task={task} result={result} onChange={updateResult} onDone={() => { complete(); next(); }} />;
    if (task.kind === 'alphabet') return <AlphabetTask task={task} result={result} onChange={updateResult} canContinue={canContinue} onDone={() => { complete(); next(); }} />;
    if (task.kind === 'room') return <RoomTask onExit={() => { stop(); onExit(); }} onSkip={skip} task={task} result={result} onChange={updateResult} canContinue={canContinue} onDone={() => { complete(); next(); }} />;
    if (task.kind === 'parentOnly') return <ParentOnlyTask task={task} canContinue={canContinue} onDone={() => { complete(); next(); }} />;
    if (task.kind === 'paper') {
      return (
        <PaperTask task={task} photo={run.paperStationPhotos[task.id]} canContinue={canContinue}
          onPhoto={(p) => patchRun(run.id, (r) => { const ph = { ...r.paperStationPhotos }; if (p) ph[task.id] = p; else delete ph[task.id]; return { ...r, paperStationPhotos: ph }; })}
          onDone={() => { complete(); next(); }} />
      );
    }
    if (task.kind === 'observation') return <ObservationTask task={task} result={result} onChange={updateResult} onDone={() => { complete(); next(); }} />;
    return (
      <ParentGate title="שער הורים – שאלון">
        <QuestionnaireTask task={task} answers={run.parentQuestionnaire[key]}
          onChange={(a) => patchRun(run.id, (r) => ({ ...r, parentQuestionnaire: { ...r.parentQuestionnaire, [key]: a } }))}
          onDone={() => { complete(); next(); }} />
      </ParentGate>
    );
  };

  return (
    <RestGate><div className="child-zone fixed inset-0 z-40 flex flex-col bg-[#fff6ee]">
      <header className="border-b border-sun-200 bg-sun-100 px-3 py-2 no-print">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => { stop(); onExit(); }} className="tap rounded-xl bg-white px-3 py-2 text-sm font-bold text-navy-700 shadow">🏠 חזרה להתחלה</button>
          <button type="button" onClick={() => { stop(); onExit(); }} className="tap flex-1 rounded-xl bg-white px-2 py-2 text-xs font-bold text-navy-700 shadow">⏸ שמור וצא להפסקה</button>
          <RestButton className="rounded-xl bg-white px-3 text-2xl shadow" />
          <button type="button" onClick={skip} className="tap rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-500 shadow">דלגו</button>
        </div>
        <div className="mt-1 text-center">
          <div className="truncate text-sm font-bold text-navy-700">{area.icon} {task.title}</div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-sun-500" style={{ width: `${((taskIndex + (result.done ? 1 : 0)) / tasks.length) * 100}%` }} /></div>
        </div>
      </header>
      <main ref={mainRef} className="mx-auto w-full max-w-lg flex-1 overflow-y-auto px-4 py-4">
        {!landCard && lesson ? <PathStrip step={lessonStep} total={task.letters.length * ({ learn: 2, sand: 1, calm: 1, play: 1, write: WRITE_ROUNDS }[task.kind])} area={task.area} /> : !landCard && !intro && task.kind === 'items' ? <PathStrip step={result.done ? task.items.length : itemIndex} total={task.items.length} area={task.area} /> : !landCard && <div className="mb-2 flex items-end justify-between">
          <Companion size={56} />
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-navy-600 shadow">{LANDS[task.area]?.icon} {LANDS[task.area]?.name}</span>
        </div>}
        {!intro && !landCard && !['items', 'questionnaire', ...LESSONS].includes(task.kind) && <h1 className="mb-3 text-center text-2xl font-extrabold text-navy-800">{task.title}</h1>}
        {body()}
      </main>
      {showBar && <ParentBar result={result} onChange={updateResult} />}
    </div></RestGate>
  );
}
