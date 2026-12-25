import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { CHEERS, TRIES } from '../data/characters.js';
import { onCompanion } from '../utils/companion.js';
import Hero from './Hero.jsx';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function useCompanionMood() {
  const [state, setState] = useState({ mood: 'idle', say: '' });
  const t = useRef(null);
  useEffect(() => {
    const off = onCompanion((kind, text) => {
      clearTimeout(t.current);
      setState({ mood: kind === 'say' ? 'try' : kind, say: text || (kind === 'cheer' ? pick(CHEERS) : kind === 'try' ? pick(TRIES) : '') });
      t.current = setTimeout(() => setState({ mood: 'idle', say: '' }), 1900);
    });
    return () => { off(); clearTimeout(t.current); };
  }, []);
  return state;
}

// The child's animal: idles, jumps for joy, tilts its head to think. Never shows an error.
export default function Companion({ size = 64, className = '' }) {
  const { profile } = useApp();
  const { mood, say } = useCompanionMood();
  return (
    <div className={`pointer-events-none flex items-end gap-2 ${className}`} aria-hidden>
      <Hero id={profile?.character} accessory={profile?.accessory} size={size} mood={mood} />
      {say && <span className="pop mb-2 rounded-2xl rounded-br-sm bg-white px-3 py-1 text-sm font-bold text-navy-700 shadow">{say}</span>}
    </div>
  );
}
