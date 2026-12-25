import React, { useEffect } from 'react';
import Hero from './Hero.jsx';
import { useApp } from '../context/AppContext.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { getCharacter, LANDS, LAND_STORY, STORY, STORY_TAIL, fillN, fillT } from '../data/characters.js';
import { tapSound } from '../utils/sfx.js';

// Chapter number = number of earlier calendar days with practice + 1 (a new chapter each practice day).
export const chapterIndex = (logs) => {
  const today = new Date().toDateString();
  const days = new Set(logs.map((l) => new Date(l.completedAt).toDateString()));
  days.delete(today);
  return days.size;
};

export function StoryChapter() {
  const { profile, logs } = useApp();
  const { speak } = useHebrewTTS();
  const ch = getCharacter(profile?.character);
  const idx = chapterIndex(logs);
  const chap = STORY[idx % STORY.length];
  const speech = `${fillN(chap.n, ch)} ${STORY_TAIL.n}`;
  return (
    <section className="mb-4 rounded-3xl bg-gradient-to-l from-amber-100 to-sun-100 p-4 shadow">
      <div className="mb-1 flex items-center gap-2">
        <Hero id={ch.id} accessory={profile?.accessory} size={52} />
        <div>
          <div className="text-xs font-bold text-amber-700">פרק {idx + 1} · הסיפור של היום</div>
          <h2 className="text-xl font-extrabold text-navy-800">{chap.tt}</h2>
        </div>
      </div>
      <p className="mb-2 leading-relaxed text-navy-700">{fillT(chap.t, ch)} {STORY_TAIL.t}</p>
      <button type="button" onClick={() => { tapSound(); speak(speech); }} className="tap rounded-full bg-white px-4 py-2 text-sm font-bold text-sky-700 shadow">🔊 שומעים את הסיפור</button>
    </section>
  );
}

// Shown when the journey enters a new land (assessment).
export function LandCard({ area, onGo }) {
  const { profile } = useApp();
  const { speakAuto, speak } = useHebrewTTS();
  const ch = getCharacter(profile?.character);
  const land = LANDS[area];
  const speech = `הִגַּעְנוּ אֶל ${land.landN}! ${fillN(LAND_STORY[area].n, ch)}`;
  useEffect(() => { const t = setTimeout(() => speakAuto(speech), 400); return () => clearTimeout(t); }, [area]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`pop flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-b ${land.bg} p-6 text-center shadow-lg`}>
      <div className="floaty text-8xl">{land.icon}</div>
      <h2 className="text-3xl font-extrabold text-navy-800">הגענו אל {land.name}!</h2>
      <Hero id={ch.id} accessory={profile?.accessory} size={110} walking />
      <p className="text-lg leading-relaxed text-navy-700">{fillT(LAND_STORY[area].t, ch)}</p>
      <button type="button" onClick={() => { tapSound(); speak(speech); }} className="tap rounded-full bg-white px-5 py-2 font-bold text-sky-700 shadow">🔊 שומעים שוב</button>
      <button type="button" onClick={onGo} className="tap w-full rounded-3xl bg-mint-500 py-4 text-2xl font-extrabold text-white shadow-lg active:scale-95">קדימה, רצים! 🏃</button>
    </div>
  );
}
