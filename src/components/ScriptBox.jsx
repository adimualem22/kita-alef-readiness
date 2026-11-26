import React from 'react';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';

// Parent Read-Aloud Mode: shown only when no Hebrew voice is available / speech failed.
export default function ScriptBox() {
  const { fallback, lastScript } = useHebrewTTS();
  if (!fallback || !lastScript) return null;
  return (
    <div className="mb-3 rounded-2xl border-2 border-sun-400 bg-sun-100 p-3 text-right shadow-sm" role="note" aria-live="polite">
      <div className="mb-1 text-sm font-bold text-amber-700">הורה מקריא:</div>
      <div className="text-xl font-medium leading-relaxed text-navy-800">{lastScript}</div>
    </div>
  );
}
