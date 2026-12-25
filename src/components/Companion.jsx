import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { getCharacter, CHEERS, TRIES, REWARDS } from '../data/characters.js';
import { onCompanion } from '../utils/companion.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

// The child's animal: idles, jumps for joy, tilts its head to think. Never shows an error.
export default function Companion({ size = 64, className = '' }) {
  const { profile } = useApp();
  const ch = getCharacter(profile?.character);
  const [mood, setMood] = useState('idle');
  const [say, setSay] = useState('');
  const t = useRef(null);
  const acc = REWARDS.find((r) => r.id === profile?.accessory);
  useEffect(() => onCompanion((kind, text) => {
    clearTimeout(t.current);
    setMood(kind === 'say' ? 'try' : kind);
    setSay(text || (kind === 'cheer' ? pick(CHEERS) : kind === 'try' ? pick(TRIES) : ''));
    t.current = setTimeout(() => { setMood('idle'); setSay(''); }, 1600);
  }), []);
  useEffect(() => () => clearTimeout(t.current), []);
  return (
    <div className={`pointer-events-none flex items-end gap-2 ${className}`} aria-hidden>
      <span className={`relative inline-block leading-none animal-${mood}`} style={{ fontSize: size }}>
        {ch.emoji}
        {acc && <span className="absolute left-1/2 -translate-x-1/2" style={{ top: -size * 0.32, fontSize: size * 0.5 }}>{acc.emoji}</span>}
      </span>
      {say && <span className="pop mb-2 rounded-2xl rounded-br-sm bg-white px-3 py-1 text-sm font-bold text-navy-700 shadow">{say}</span>}
      {mood === 'cheer' && <span className="pop mb-6 text-2xl">✨</span>}
    </div>
  );
}
