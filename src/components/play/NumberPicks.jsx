import React from 'react';

// Big number stones to choose from. With `help` only the right one stays bright.
export default function NumberPicks({ options, answer, help, solved, onPick }) {
  return (
    <div className="flex justify-center gap-[4cqw]" dir="ltr">
      {options.map((n) => (
        <button key={n} type="button" aria-label={`המספר ${n}`} disabled={solved} onClick={() => onPick(n)}
          className={`tap play-number flex items-center justify-center rounded-3xl bg-white/95 font-extrabold text-navy-800 shadow-lg transition active:scale-95 ${solved ? (n === answer ? '' : 'hidden') : help ? (n === answer ? 'glow scale-110' : 'opacity-40') : ''}`}>{n}</button>
      ))}
    </div>
  );
}
