import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { tapSound } from '../utils/sfx.js';
import valley from '../assets/dino/valley.webp';
import Painted, { isPainted, POSE } from './Painted.jsx';

export const VALLEY_SRC = valley;
export const hostOf = (profile) => (isPainted(profile?.character) ? profile.character : 'trex');

// Full-screen painted dinosaur valley. Everything inside is placed with --s, the height of the picture, so it stays
// on the nest on every screen. `life` (0–1) is how much colour has returned to the valley.
// `picture` swaps the valley for another painted place, and `pose` null leaves the guide to the caller.
// `rim` repeats the front of the nest above the eggs that lie in it.
export default function Valley({ picture = valley, className = '', life = 1, rim = false, pose = 'idle', arriving = false, lit = [], letters = [], onExit, onSkip, children, ...rest }) {
  const { profile } = useApp();
  const tint = { filter: `saturate(${0.45 + 0.55 * life}) brightness(${0.94 + 0.06 * life})`, transition: 'filter 1.5s' };
  return (
    <div className={`valley fixed inset-0 z-50 select-none overflow-hidden bg-[#2f4a34] ${className}`} {...rest}>
      <div className="absolute inset-0" style={tint}><img src={picture} alt="" draggable="false" className="valley-back h-full w-full max-w-none object-cover" /></div>
      <img src={picture} alt="" draggable="false" className="valley-pic absolute bottom-0 left-1/2 max-w-none -translate-x-1/2" style={tint} />
      {rim && <img src={valley} alt="" draggable="false" className="valley-pic valley-rim absolute bottom-0 left-1/2 z-[5] max-w-none -translate-x-1/2" style={tint} />}
      {children}
      {pose && <div className={`valley-host absolute z-[25] ${arriving ? 'valley-arrive' : ''}`}>
        <div className={`h-full w-full ${pose === 'cheer' ? 'baby-hop' : pose === 'walk' ? 'waddle-bob' : 'breathe'}`}>
          <Painted strip={hostOf(profile)} frame={POSE[pose]} className={pose === 'walk' ? 'waddle' : ''} />
        </div>
      </div>}
      <div className="absolute inset-x-3 top-3 z-40 flex items-center justify-between">
        <button type="button" aria-label="חזרה להתחלה" onClick={() => { tapSound(); onExit(); }} className="tap flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-3xl shadow-lg">🏠</button>
        <div className="flex gap-2 rounded-2xl bg-black/30 px-3 py-2" aria-hidden dir="rtl">
          {letters.map((ch) => <span key={ch} className={`flex h-9 w-9 items-center justify-center rounded-full text-xl font-extrabold ${lit.includes(ch) ? 'pop bg-[#ffcf4d] text-[#4a2c17]' : 'bg-white/25 text-white/80'}`}>{ch}</span>)}
        </div>
      </div>
      {onSkip && <button type="button" onClick={onSkip} className="tap absolute bottom-3 right-3 z-40 landscape:left-3 landscape:right-auto rounded-xl bg-white/75 px-3 py-2 text-xs font-bold text-slate-600 shadow">דלגו</button>}
    </div>
  );
}
