import React, { useEffect, useState } from 'react';
import { useBack, useBackAtHome } from './hooks/useBack.js';
import { useApp } from './context/AppContext.jsx';
import ProfileSetup from './screens/ProfileSetup.jsx';
import JourneyScreen from './screens/JourneyScreen.jsx';
import PracticeScreen from './screens/PracticeScreen.jsx';
import ParentArea from './screens/ParentArea.jsx';
import StickerAlbum from './screens/StickerAlbum.jsx';
import Logo from './components/Logo.jsx';
import { totalStars, stickersUnlocked } from './utils/rewards.js';
import { usePrefs } from './hooks/useHebrewTTS.js';
import { setPrefs } from './utils/prefs.js';

const NAV = [
  ['journey', '🗺️', 'המסע'],
  ['practice', '⭐', 'המשימות'],
  ['album', '📒', 'האלבום'],
  ['parent', '👨‍👩‍👧', 'הורים'],
];

export default function App() {
  const { loading, error, profile, saveProfile, runs, logs } = useApp();
  const prefs = usePrefs();
  const [tab, setTab] = useState('journey');
  useEffect(() => { if (!profile) setTab('journey'); }, [profile]);

  useBack(!!profile && tab !== 'journey', () => setTab('journey'), 1);
  const leaving = useBackAtHome();
  const toast = leaving && (
    <div role="status" className="pop fixed inset-x-0 top-20 z-[60] mx-auto w-fit rounded-full bg-navy-800 px-6 py-3 text-lg font-bold text-white shadow-lg">לחיצה נוספת על חזור תצא מהמשחק</div>
  );

  const unlocked = stickersUnlocked(totalStars(runs, logs));
  // Opening the album counts as seeing every sticker in it.
  useEffect(() => { if (tab === 'album' && prefs.stickersSeen >= 0 && unlocked > prefs.stickersSeen) setPrefs({ stickersSeen: unlocked }); }, [tab, unlocked, prefs.stickersSeen]);

  if (loading) return <div className="flex h-full items-center justify-center"><Logo size={120} className="floaty" /></div>;
  if (error) return <div className="p-8 text-center text-lg text-navy-800">{error}</div>;
  if (!profile) return <div className="h-full overflow-y-auto"><ProfileSetup onSave={saveProfile} />{toast}</div>;
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto pb-24">
        {(tab === 'album' || tab === 'parent') && (
          <div className="mx-auto max-w-2xl px-4 pt-3 no-print">
            <button type="button" onClick={() => setTab('journey')} className="tap rounded-xl bg-white px-4 py-2 text-sm font-bold text-navy-700 shadow">➜ חזרה למסע</button>
          </div>
        )}
        {tab === 'journey' && <JourneyScreen goParent={() => setTab('parent')} goAlbum={() => setTab('album')} />}
        {tab === 'practice' && <PracticeScreen goHome={() => setTab('journey')} goAlbum={() => setTab('album')} />}
        {tab === 'album' && <StickerAlbum goPractice={() => setTab('practice')} />}
        {tab === 'parent' && <ParentArea goJourney={() => setTab('journey')} />}
      </div>
      {toast}
      <nav className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-2 no-print" aria-label="ניווט ראשי">
        <div className="nav-pill pointer-events-auto mx-auto grid max-w-lg grid-cols-4 gap-1 rounded-[1.75rem] bg-white/95 p-1.5 backdrop-blur">
          {NAV.map(([id, icon, label]) => {
            const on = tab === id;
            return (
              <button key={id} type="button" onClick={() => setTab(id)} aria-current={on ? 'page' : undefined}
                className={`tap relative flex flex-col items-center justify-center rounded-3xl py-1.5 leading-tight transition ${on ? 'bg-sun-500 text-white' : 'text-navy-600'}`}>
                <span className={`text-2xl ${on ? '' : 'opacity-80'}`}>{icon}</span>
                <span className="text-xs font-bold">{label}</span>
                {id === 'album' && !on && prefs.stickersSeen >= 0 && unlocked > prefs.stickersSeen && <span className="absolute right-3 top-1 h-3 w-3 rounded-full bg-sun-500 ring-2 ring-white" />}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
