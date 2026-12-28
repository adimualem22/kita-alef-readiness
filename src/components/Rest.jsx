import React, { createContext, useContext, useState } from 'react';
import { tapSound } from '../utils/sfx.js';
import CalmTv from './CalmTv.jsx';

const RestContext = createContext(null);

// Every game sits inside a gate. "I need a break" swaps the game for the calm corner, so the game's voice, microphone
// and timers really stop. Coming back opens the game at the step where the child left it.
export function RestGate({ children }) {
  const [resting, setResting] = useState(false);
  if (resting) return <CalmTv back="חוזרים למשחק" onBack={() => setResting(false)} />;
  return <RestContext.Provider value={() => { tapSound(); setResting(true); }}>{children}</RestContext.Provider>;
}

export function RestButton({ className = '' }) {
  const rest = useContext(RestContext);
  if (!rest) return null;
  return <button type="button" aria-label="אני צריך הפסקה" onClick={rest} className={`tap flex shrink-0 items-center justify-center ${className}`}>📺</button>;
}
