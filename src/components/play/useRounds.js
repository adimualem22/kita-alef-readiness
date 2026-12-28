import { useEffect, useRef, useState } from 'react';
import { useHebrewTTS } from '../../hooks/useHebrewTTS.js';
import { emitCompanion } from '../../utils/companion.js';
import { softTry, sparkle, successChime } from '../../utils/sfx.js';

// Rounds of a short game. There is no failing: after a pick that does not fit, the voice helps, and from `HELP` tries
// on `help` is true and the game shows the answer, which the child then taps.
export const HELP = 2;
export function useRounds({ total, start = 0, onStep, onDone }) {
  const tts = useHebrewTTS();
  const [step, setStep] = useState(start < total ? start : 0);
  const [solved, setSolved] = useState(false);
  const [misses, setMisses] = useState(0);
  const [turn, setTurn] = useState(0); // how many times the game was started again
  const timers = useRef([]);
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => () => { clear(); tts.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { onStep?.(step); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (n) => { clear(); setSolved(false); setMisses(0); setStep(n); };
  return {
    ...tts, step, solved, misses, turn, later, clear, help: misses >= HELP, last: step === total - 1,
    solve: (say) => { setSolved(true); successChime(); sparkle(); emitCompanion('cheer'); if (say) tts.speak(say); },
    miss: (say) => { setMisses((m) => m + 1); softTry(); tts.speak(say); },
    next: () => { if (step + 1 >= total) onDone(); else go(step + 1); },
    again: () => { setTurn((t) => t + 1); go(0); },
  };
}
