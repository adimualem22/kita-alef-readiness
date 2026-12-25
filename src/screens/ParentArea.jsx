import React, { useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { useApp } from '../context/AppContext.jsx';
import ParentGate from '../components/ParentGate.jsx';
import Dashboard from './Dashboard.jsx';
import ReportView from './ReportView.jsx';
import Settings from './Settings.jsx';

const TABS = [['dash', '📊 התקדמות'], ['reports', '📄 דוחות'], ['settings', '⚙️ הגדרות']];

function Reports() {
  const { runs } = useApp();
  const done = runs.filter((r) => r.status === 'completed');
  const [sel, setSel] = useState(done.length ? done[done.length - 1].id : null);
  if (!done.length) return <p className="rounded-2xl bg-white p-4 text-navy-600">עדיין אין דוחות. דוח נוצר אוטומטית עם סיום המבדק הראשון.</p>;
  const run = done.find((r) => r.id === sel) || done[done.length - 1];
  return (
    <div>
      <div className="mb-3 flex gap-2 overflow-x-auto no-print">
        {done.map((r) => <button key={r.id} type="button" onClick={() => setSel(r.id)} className={`tap shrink-0 rounded-full px-4 py-1 font-bold ${r.id === run.id ? 'bg-navy-700 text-white' : 'bg-white text-navy-700'}`}>מבדק {r.runNumber}</button>)}
      </div>
      <ReportView key={run.id} run={run} />
    </div>
  );
}

export default function ParentArea({ goJourney }) {
  const { lockParent } = useApp();
  const [tab, setTab] = useState('dash');
  useBack(tab !== 'dash', () => setTab('dash'));
  return (
    <div className="parent-theme min-h-full">
      <ParentGate>
        <div className="mx-auto max-w-2xl px-4 pb-6 pt-3">
          <header className="mb-3 flex items-center justify-between no-print">
            <h1 className="text-2xl font-extrabold text-navy-800">אזור הורים</h1>
            <button type="button" onClick={lockParent} className="tap rounded-xl bg-white px-3 py-2 text-sm font-bold text-navy-700 shadow">🔒 נעילה</button>
          </header>
          <nav className="mb-4 grid grid-cols-3 gap-2 no-print">
            {TABS.map(([id, label]) => <button key={id} type="button" onClick={() => setTab(id)} className={`tap rounded-xl py-2 text-sm font-bold ${tab === id ? 'bg-navy-700 text-white' : 'bg-white text-navy-700'}`}>{label}</button>)}
          </nav>
          {tab === 'dash' && <Dashboard goJourney={goJourney} goSettings={() => setTab('settings')} />}
          {tab === 'reports' && <Reports />}
          {tab === 'settings' && <Settings />}
        </div>
      </ParentGate>
    </div>
  );
}
