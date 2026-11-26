import React from 'react';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound } from '../utils/sfx.js';

export default function ReadAgainButton({ text, className = '' }) {
  const { speak } = useHebrewTTS();
  return (
    <button type="button" onClick={() => { tapSound(); speak(text); }}
      className={`tap flex items-center justify-center gap-2 rounded-full bg-sky-400 px-6 py-3 text-lg font-bold text-white shadow-md active:scale-95 ${className}`}>
      <span aria-hidden>🔊</span> הקרא שוב
    </button>
  );
}
