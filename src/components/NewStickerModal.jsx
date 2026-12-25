import React, { useEffect } from 'react';
import { useBack } from '../hooks/useBack.js';
import { successChime } from '../utils/sfx.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';

export default function NewStickerModal({ sticker, onClose, onAlbum }) {
  const { speak } = useHebrewTTS();
  useBack(true, onClose, 5);
  useEffect(() => { successChime(); speak(`יֵשׁ לָנוּ מַדְבֵּקָה חֲדָשָׁה! ${sticker.name}!`); }, [sticker, speak]);
  return (
    <div className="child-zone fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-6" role="dialog" aria-modal="true" aria-label="מדבקה חדשה">
      <div className="pop w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl">
        <div className="relative mx-auto mb-3 flex h-44 w-44 items-center justify-center">
          <div className="rays absolute inset-0" />
          <span className="sticker wiggle relative text-8xl">{sticker.emoji}</span>
        </div>
        <h2 className="text-3xl font-extrabold text-navy-800">מדבקה חדשה!</h2>
        <p className="mb-4 text-lg text-navy-600">{sticker.name.replace(/[\u0591-\u05C7]/g, '')} נכנס/ה לאלבום שלך</p>
        <div className="flex flex-col gap-2">
          <button type="button" onClick={onAlbum} className="tap rounded-2xl bg-sun-500 py-3 text-xl font-extrabold text-white shadow-lg active:scale-95">לאלבום 📒</button>
          <button type="button" onClick={onClose} className="tap rounded-2xl bg-navy-50 py-3 font-bold text-navy-700">ממשיכים</button>
        </div>
      </div>
    </div>
  );
}
