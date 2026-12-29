import React from 'react';
import { useHebrewTTS } from '../../hooks/useHebrewTTS.js';
import { tapSound } from '../../utils/sfx.js';
import ScriptBox from '../ScriptBox.jsx';
import Valley from '../Valley.jsx';

// The frame shared by the short games: the place, the title with "hear again", the rounds, and the next button.
// A round never ends by itself: the child presses "next", so nothing is cut off.
export default function PlayStage({ id, title, say, step, total, solved, last, onNext, onAgain, again = '🔁 שוב', onExit, onSkip, pose, className = '', stageClass = '', stageRef, stageProps, children, scene, ...valley }) {
  const { speak, stop } = useHebrewTTS();
  const rounds = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <Valley className={`feed play ${className}`} pose={pose === undefined ? (solved ? 'cheer' : 'listen') : pose} letters={rounds} lit={rounds.slice(0, step + (solved ? 1 : 0))} data-testid={`play-${id}`} data-step={step} data-solved={solved}
      onExit={() => { stop(); onExit(); }} onSkip={onSkip && (() => { stop(); onSkip(); })} {...valley}>
      {scene}
      <div dir="rtl" className="volcano-title pointer-events-none absolute z-30 flex flex-col items-center gap-1 text-center">
        <ScriptBox />
        <div className="flex items-center gap-3 rounded-3xl bg-white/90 px-4 py-2 shadow-lg">
          <h2 className="text-lg font-extrabold leading-tight text-navy-800">{title}</h2>
          <button type="button" onClick={() => { tapSound(); speak(say); }} aria-label="שומעים שוב" className="tap pointer-events-auto shrink-0 rounded-full bg-sky-400 px-3 py-2 text-xl text-white">🔊</button>
        </div>
      </div>
      <div ref={stageRef} className={`play-stage absolute z-[26] ${stageClass}`} {...stageProps}>{children}</div>
      {solved && (
        <div dir="rtl" className="sand-next absolute z-40 flex items-center justify-center gap-2">
          {last && onAgain && <button type="button" onClick={() => { tapSound(); onAgain(); }} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-white/95 px-3 text-lg landscape:px-2 landscape:text-base font-bold text-navy-700 shadow-lg">{again}</button>}
          <button type="button" onClick={() => { tapSound(); stop(); onNext(); }} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-mint-400 px-4 text-xl font-bold text-white shadow-lg">{last ? 'סיימנו ➜' : 'ממשיכים ➜'}</button>
        </div>
      )}
    </Valley>
  );
}
