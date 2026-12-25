import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { STICKER_PAGES, STICKERS, STARS_PER_STICKER, totalStars, stickersUnlocked } from '../utils/rewards.js';
import { sparkle, tapSound } from '../utils/sfx.js';

// Sticker album: every few stars (from the journey and from daily missions) opens a new sticker.
export default function StickerAlbum({ goPractice }) {
  const { runs, logs, profile } = useApp();
  const { speak } = useHebrewTTS();
  const [hop, setHop] = useState(null);
  const stars = totalStars(runs, logs);
  const open = stickersUnlocked(stars);
  const toNext = open >= STICKERS.length ? 0 : STARS_PER_STICKER - (stars % STARS_PER_STICKER);
  let idx = 0;

  const tapSticker = (s, unlocked) => {
    if (!unlocked) { tapSound(); return; }
    sparkle(); setHop(s.id); speak(s.name);
    setTimeout(() => setHop(null), 1300);
  };

  return (
    <div className="child-zone mx-auto max-w-lg px-4 pb-6 pt-4">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-navy-800">אלבום המדבקות</h1>
          <p className="text-navy-600">{profile?.firstName ? `${profile.firstName}, ` : ''}אספת {open} מתוך {STICKERS.length} מדבקות</p>
        </div>
        <div className="rounded-2xl bg-sun-200 px-4 py-2 text-xl font-extrabold text-amber-800" aria-label="כוכבים">⭐ {stars}</div>
      </header>

      <div className="mb-4 rounded-3xl bg-white p-4 shadow">
        {open < STICKERS.length ? (
          <>
            <div className="mb-2 font-bold text-navy-700">עוד {toNext} {toNext === 1 ? 'כוכב' : 'כוכבים'} למדבקה הבאה 🎁</div>
            <div className="flex gap-2" aria-hidden>
              {Array.from({ length: STARS_PER_STICKER }).map((_, i) => (
                <span key={i} className={`flex h-10 flex-1 items-center justify-center rounded-2xl text-xl ${i < STARS_PER_STICKER - toNext ? 'bg-sun-400' : 'bg-sun-100'}`}>{i < STARS_PER_STICKER - toNext ? '⭐' : ''}</span>
              ))}
            </div>
            <button type="button" onClick={() => { tapSound(); goPractice(); }} className="tap mt-3 w-full rounded-2xl bg-sun-500 py-3 text-lg font-extrabold text-white shadow-lg active:scale-95">לאסוף כוכבים ⭐</button>
          </>
        ) : (
          <div className="text-center text-xl font-extrabold text-navy-800">🏆 האלבום מלא! כל הכבוד!</div>
        )}
      </div>

      {STICKER_PAGES.map((page) => (
        <section key={page.id} className={`mb-4 rounded-3xl bg-gradient-to-br ${page.bg} p-4 shadow`}>
          <h2 className="mb-3 text-xl font-extrabold text-navy-800">{page.title}</h2>
          <div className="grid grid-cols-3 gap-3">
            {page.items.map(([emoji, name], i) => {
              const s = { id: `${page.id}-${i}`, emoji, name };
              const unlocked = idx < open;
              idx += 1;
              return (
                <button key={s.id} type="button" onClick={() => tapSticker(s, unlocked)} aria-label={unlocked ? name.replace(/[\u0591-\u05C7]/g, '') : 'מדבקה נעולה'}
                  className={`tap flex aspect-square flex-col items-center justify-center rounded-2xl border-4 border-dashed ${unlocked ? 'border-white bg-white/90' : 'border-white/70 bg-white/40'}`}>
                  <span className={`text-5xl ${unlocked ? 'sticker' : 'sticker-locked'} ${hop === s.id ? 'wiggle' : ''}`}>{emoji}</span>
                  {unlocked && <span className="mt-1 text-xs font-bold text-navy-700">{name.replace(/[\u0591-\u05C7]/g, '')}</span>}
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
