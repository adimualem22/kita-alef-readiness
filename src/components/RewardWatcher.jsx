import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { unlockedRewards } from '../data/characters.js';
import { successChime, sparkle } from '../utils/sfx.js';

// Celebrates the newest unlocked prize (rendered only on calm screens, never mid-task).
export default function RewardWatcher() {
  const { profile, stars, saveProfile } = useApp();
  const { speak } = useHebrewTTS();
  const list = unlockedRewards(stars);
  const seen = profile?.rewardsSeen ?? 0;
  const [spoken, setSpoken] = React.useState(false);
  const fresh = list.length > seen ? list[list.length - 1] : null;
  React.useEffect(() => {
    if (fresh && !spoken) { setSpoken(true); successChime(); setTimeout(sparkle, 300); setTimeout(() => speak(`פְּרָס חָדָשׁ! ${fresh.nameN}`), 500); }
  }, [fresh, spoken]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!fresh || !profile?.character) return null;
  const take = () => saveProfile({ ...profile, rewardsSeen: list.length, accessory: fresh.kind === 'acc' ? fresh.id : profile.accessory });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
      <div className="pop w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
        <div className="text-sm font-bold text-amber-700">🎁 פרס חדש!</div>
        <div className="floaty my-2 text-8xl">{fresh.emoji}</div>
        <h2 className="mb-1 text-2xl font-extrabold text-navy-800">{fresh.name}</h2>
        <p className="mb-4 text-navy-600">{fresh.kind === 'acc' ? 'אפשר ללבוש אותו ל' : 'הוא מקשט את הבית של '}חבר שלנו למסע</p>
        <button type="button" onClick={take} className="tap w-full rounded-3xl bg-mint-500 py-3 text-2xl font-extrabold text-white shadow-lg active:scale-95">וואו, תודה! 🎉</button>
      </div>
    </div>
  );
}
