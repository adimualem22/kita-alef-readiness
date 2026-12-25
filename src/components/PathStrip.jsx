import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useCompanionMood } from './Companion.jsx';
import Hero from './Hero.jsx';

const SCENE = {
  literacy: ['from-emerald-200 to-lime-100', '🌲', '🌳', '🍄'],
  math: ['from-indigo-200 to-slate-100', '⛰️', '🏔️', '☁️'],
  motor: ['from-cyan-200 to-teal-100', '🌿', '🦆', '🪨'],
  emotional: ['from-pink-200 to-rose-100', '🌷', '🌸', '🦋'],
  social: ['from-amber-200 to-orange-100', '🏠', '🌻', '🏡'],
};

// Little side-view world inside a task: every finished item moves the animal one stone closer to
// the treasure, whatever the answer was. Progress, never a grade.
export default function PathStrip({ step, total, area = 'literacy' }) {
  const { profile } = useApp();
  const { mood, say } = useCompanionMood();
  const [walking, setWalking] = useState(false);
  const first = React.useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    setWalking(true);
    const t = setTimeout(() => setWalking(false), 1000);
    return () => clearTimeout(t);
  }, [step]);
  const at = (i) => `calc(2.6rem + (100% - 5.6rem) * ${i / total})`; // measured from the right (RTL)
  const [bg, a, b, c] = SCENE[area] || SCENE.literacy;
  const arrived = step >= total;
  return (
    <div className={`relative mb-4 h-32 overflow-hidden rounded-3xl bg-gradient-to-b ${bg} shadow`} role="img" aria-label={`תחנה ${Math.min(step + 1, total)} מתוך ${total}`}>
      <span className="absolute right-[22%] top-3 text-3xl opacity-80">{a}</span><span className="absolute right-[50%] top-2 text-4xl opacity-80">{b}</span><span className="absolute right-[76%] top-5 text-2xl opacity-80">{c}</span>
      <div className="absolute inset-x-0 bottom-0 h-9 bg-[#e9c98f]" /><div className="absolute inset-x-0 bottom-9 h-1.5 bg-[#86c06c]" />
      {Array.from({ length: total }).map((_, i) => <span key={i} className={`absolute bottom-2.5 h-4 w-8 translate-x-1/2 rounded-full ${i < step ? 'bg-sun-400' : 'bg-white/80'}`} style={{ right: at(i) }} />)}
      <span className={`absolute bottom-3 translate-x-1/2 text-4xl ${arrived ? 'wiggle' : ''}`} style={{ right: `calc(100% - 1.6rem)` }}>{arrived ? '💎' : '🎁'}</span>
      <div className="absolute bottom-3 translate-x-1/2 transition-[right] duration-1000 ease-in-out" style={{ right: at(step) }}>
        <Hero id={profile?.character} accessory={profile?.accessory} size={62} mood={mood} walking={walking} flip />
      </div>
      {say && <span className="pop absolute right-1/2 top-2 translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-3 py-1 text-sm font-bold text-navy-700 shadow">{say}</span>}
    </div>
  );
}
