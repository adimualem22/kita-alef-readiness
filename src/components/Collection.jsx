import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import Companion from './Companion.jsx';
import { getCharacter, REWARDS } from '../data/characters.js';
import { tapSound } from '../utils/sfx.js';

export default function Collection({ onClose, onChangeAnimal }) {
  const { profile, stars, saveProfile } = useApp();
  const { speak } = useHebrewTTS();
  const ch = getCharacter(profile?.character);
  const accs = REWARDS.filter((r) => r.kind === 'acc');
  const decor = REWARDS.filter((r) => r.kind === 'decor');
  const wear = (id) => { tapSound(); saveProfile({ ...profile, accessory: id }); };
  return (
    <div className="child-zone fixed inset-0 z-40 flex flex-col bg-[#fff8e7]">
      <header className="flex items-center gap-2 border-b border-sun-200 bg-sun-100 px-3 py-2">
        <button type="button" onClick={onClose} className="tap rounded-xl bg-white px-3 py-2 text-sm font-bold text-navy-700 shadow">🏠 חזרה להתחלה</button>
        <h1 className="flex-1 text-center text-lg font-extrabold text-navy-800">האוסף שלי</h1>
        <span className="rounded-2xl bg-sun-200 px-3 py-1 font-extrabold text-amber-800">⭐ {stars}</span>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-4 flex flex-col items-center rounded-3xl bg-white p-4 shadow">
          <div className="pt-6"><Companion size={96} /></div>
          <div className="mt-1 text-lg font-extrabold text-navy-800">{ch.name} שלי</div>
          <button type="button" onClick={onChangeAnimal} className="tap mt-2 rounded-full bg-sky-100 px-4 py-1 text-sm font-bold text-sky-700">🔄 מחליפים חבר למסע</button>
        </div>

        <h2 className="mb-2 text-xl font-extrabold text-navy-800">מלבישים את {ch.name}</h2>
        <div className="mb-5 grid grid-cols-4 gap-2">
          <button type="button" onClick={() => wear(null)} className={`tap rounded-2xl border-4 bg-white p-2 text-center shadow ${!profile?.accessory ? 'border-sun-400' : 'border-transparent'}`}><div className="text-3xl">🚫</div><div className="text-xs font-bold text-navy-700">בלי</div></button>
          {accs.map((r) => {
            const on = stars >= r.at;
            return (
              <button key={r.id} type="button" disabled={!on} onClick={() => { wear(r.id); speak(r.nameN); }} aria-label={on ? r.name : `${r.name} – נפתח אחרי ${r.at} כוכבים`}
                className={`tap rounded-2xl border-4 bg-white p-2 text-center shadow ${profile?.accessory === r.id ? 'border-sun-400' : 'border-transparent'} ${on ? '' : 'opacity-50'}`}>
                <div className="text-3xl">{on ? r.emoji : '🔒'}</div>
                <div className="text-xs font-bold text-navy-700">{on ? r.name : `⭐ ${r.at}`}</div>
              </button>
            );
          })}
        </div>

        <h2 className="mb-2 text-xl font-extrabold text-navy-800">הבית של {ch.name}</h2>
        <div className="rounded-3xl bg-gradient-to-b from-sky-100 to-emerald-100 p-4 shadow">
          <div className="flex min-h-[5rem] flex-wrap items-end justify-center gap-3 text-5xl">
            {decor.filter((r) => stars >= r.at).map((r) => <span key={r.id} className="floaty" title={r.name}>{r.emoji}</span>)}
            {!decor.some((r) => stars >= r.at) && <span className="text-base font-bold text-navy-600">אוספים כוכבים כדי לקשט את הבית ⭐</span>}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs font-bold text-navy-600">
            {decor.filter((r) => stars < r.at).map((r) => <span key={r.id} className="rounded-full bg-white/70 px-2 py-1">🔒 {r.name} · ⭐ {r.at}</span>)}
          </div>
        </div>
      </main>
    </div>
  );
}
