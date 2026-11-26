import React, { useEffect, useState } from 'react';
import { useApp } from './context/AppContext.jsx';
import ProfileSetup from './screens/ProfileSetup.jsx';
import JourneyScreen from './screens/JourneyScreen.jsx';
import PracticeScreen from './screens/PracticeScreen.jsx';
import ParentArea from './screens/ParentArea.jsx';

const NAV = [
  ['journey', '🗺️', 'מסע הילד', '(מבדק)'],
  ['practice', '⭐', 'המשימות שלי', '(תרגול יומי)'],
  ['parent', '👨‍👩‍👧', 'אזור הורים', '(דוחות והתקדמות)'],
];

export default function App() {
  const { loading, error, profile, saveProfile } = useApp();
  const [tab, setTab] = useState('journey');
  useEffect(() => { if (!profile) setTab('journey'); }, [profile]);
  if (loading) return <div className="flex h-full items-center justify-center text-6xl floaty">🎒</div>;
  if (error) return <div className="p-8 text-center text-lg text-navy-800">{error}</div>;
  if (!profile) return <div className="h-full overflow-y-auto"><ProfileSetup onSave={saveProfile} /></div>;
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {tab === 'journey' && <JourneyScreen goParent={() => setTab('parent')} />}
        {tab === 'practice' && <PracticeScreen goHome={() => setTab('journey')} />}
        {tab === 'parent' && <ParentArea goJourney={() => setTab('journey')} />}
      </div>
      <nav className="safe-bottom z-30 grid grid-cols-3 border-t-2 border-sun-200 bg-white no-print" aria-label="ניווט ראשי">
        {NAV.map(([id, icon, label, sub]) => (
          <button key={id} type="button" onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined}
            className={`tap flex flex-col items-center py-2 leading-tight ${tab === id ? 'bg-sun-100 text-navy-800' : 'text-slate-500'}`}>
            <span className="text-2xl">{icon}</span>
            <span className="text-xs font-bold">{label}</span>
            <span className="text-[10px]">{sub}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
