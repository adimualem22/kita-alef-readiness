import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DOMAINS, DOMAIN_ORDER } from '../data/assessmentData.js';
import ProgressChart from '../components/ProgressChart.jsx';
import LetterProgress from '../components/LetterProgress.jsx';
import Portfolio from '../components/Portfolio.jsx';
import VoiceClips from '../components/VoiceClips.jsx';
import InstallBanner from '../components/InstallBanner.jsx';
import { usePrefs } from '../hooks/useHebrewTTS.js';
import { ratingLabel } from '../data/practiceLabels.js';
import { weeklyStats, weeklySummaryText } from '../utils/weeklySummary.js';

const card = 'rounded-3xl bg-white p-4 shadow-soft';
const DAY = 86400000;

export default function Dashboard({ goJourney, goSettings }) {
  const { runs, logs, startRun, profile, plan } = useApp();
  const [shared, setShared] = React.useState('');
  const week = weeklyStats(logs);
  const share = async () => {
    const text = weeklySummaryText({ profile, logs, runs, plan });
    try {
      if (navigator.share) { await navigator.share({ text }); setShared('נפתח חלון השיתוף ✓'); return; }
    } catch (e) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); setShared('הסיכום הועתק – אפשר להדביק בוואטסאפ ✓'); }
    catch { setShared(text); }
  };
  const prefs = usePrefs();
  const done = runs.filter((r) => r.status === 'completed');
  const last = done[done.length - 1];
  const active = runs.find((r) => r.status === 'in_progress');
  const since = last ? logs.filter((l) => l.completedAt > last.completedAt).length : logs.length;
  const days = last ? Math.floor((Date.now() - new Date(last.completedAt).getTime()) / DAY) : 0;
  const due = last && (days >= 21 || since >= 12);
  const needBackup = last && (!prefs.lastBackupAt || prefs.lastBackupAt < last.completedAt);
  const recent = logs.filter((l) => Date.now() - new Date(l.completedAt).getTime() < 14 * DAY);
  const byDomain = Object.fromEntries(DOMAIN_ORDER.map((d) => [d, recent.filter((l) => l.domain === d).length]));
  const maxD = Math.max(1, ...Object.values(byDomain));

  return (
    <div className="flex flex-col gap-4 text-right">
      <InstallBanner />
      {needBackup && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-navy-800">
          💾 סיימתם מבדק – כדאי לייצא גיבוי. <button type="button" onClick={goSettings} className="font-bold text-sky-700 underline">לייצוא גיבוי</button>
          <div className="text-xs text-navy-600">תאריך גיבוי אחרון: {prefs.lastBackupAt ? new Date(prefs.lastBackupAt).toLocaleDateString('he-IL') : 'עדיין לא בוצע'}</div>
        </div>
      )}
      <LetterProgress />
      <section className={`${card} bg-gradient-to-l from-sun-100 to-white`}>
        <h2 className="mb-1 text-xl font-extrabold text-navy-800">🗓️ השבוע של {profile?.firstName}</h2>
        <div className="mb-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-white p-2 shadow-sm"><div className="text-2xl font-extrabold text-navy-800">{week.count}</div><div className="text-xs text-navy-600">משימות</div></div>
          <div className="rounded-2xl bg-white p-2 shadow-sm"><div className="text-2xl font-extrabold text-navy-800">{week.days}/7</div><div className="text-xs text-navy-600">ימים עם תרגול</div></div>
          <div className="rounded-2xl bg-white p-2 shadow-sm"><div className="text-2xl font-extrabold text-navy-800">{week.streak}</div><div className="text-xs text-navy-600">ימים ברצף 🔥</div></div>
        </div>
        {week.hard.length > 0 && <p className="mb-2 text-sm text-navy-700">💪 ממשיכים לחזק: {week.hard.join(', ')}</p>}
        <button type="button" onClick={share} className="tap w-full rounded-2xl bg-navy-700 py-2 font-bold text-white">📤 שיתוף סיכום שבועי (וואטסאפ / גננת)</button>
        {shared && <p className="mt-2 whitespace-pre-line text-sm text-navy-600">{shared}</p>}
      </section>

      <section className={card}>
        <h2 className="mb-2 text-xl font-extrabold text-navy-800">התקדמות לאורך זמן – {profile?.firstName}</h2>
        <ProgressChart runs={runs} />
      </section>

      <section className={`${card} ${due ? 'border-2 border-sky-400' : ''}`}>
        <h3 className="mb-1 text-lg font-extrabold text-navy-800">🔁 מבדק חוזר</h3>
        {!last && <p className="text-navy-600">{active ? 'יש מבדק פתוח. אפשר להמשיך אותו בלשונית "מסע הילד".' : 'עדיין לא הושלם מבדק. התחילו בלשונית "מסע הילד".'}</p>}
        {last && (
          <>
            <p className="text-navy-700">{due ? 'הגיע הזמן למבדק חוזר! ' : 'מבדק חוזר מומלץ לאחר 3–4 שבועות או 12 משימות. '}עברו {days} ימים ו־{since} משימות מאז המבדק האחרון.</p>
            <p className="text-sm text-navy-600">המבדק הבא ישתמש בגרסה {last.itemSetVersion === 'A' ? 'ב׳' : 'א׳'} עם מילים וסיפורים חדשים.</p>
            {!active && <button type="button" onClick={async () => { await startRun(); goJourney(); }} className={`tap mt-2 rounded-xl px-5 py-2 font-bold ${due ? 'bg-sky-500 text-white' : 'bg-navy-50 text-navy-700'}`}>התחלת מבדק חוזר</button>}
            {active && <button type="button" onClick={goJourney} className="tap mt-2 rounded-xl bg-navy-50 px-5 py-2 font-bold text-navy-700">להמשך המבדק הפתוח</button>}
          </>
        )}
      </section>

      <section className={card}>
        <h3 className="mb-2 text-lg font-extrabold text-navy-800">📊 מעקב תרגול (14 ימים אחרונים)</h3>
        {DOMAIN_ORDER.map((d) => (
          <div key={d} className="mb-2 flex items-center gap-2">
            <span className="w-20 text-sm font-bold" style={{ color: DOMAINS[d].color }}>{DOMAINS[d].short}</span>
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${(byDomain[d] / maxD) * 100}%`, background: DOMAINS[d].color }} /></div>
            <span className="w-6 text-sm">{byDomain[d]}</span>
          </div>
        ))}
        {logs.slice(-5).reverse().map((l) => <div key={l.id} className="border-t py-1 text-sm text-navy-700">{new Date(l.completedAt).toLocaleDateString('he-IL')} · {l.title} · {ratingLabel(l.rating)}</div>)}
        {!logs.length && <p className="text-navy-600">עוד לא בוצעו משימות תרגול.</p>}
      </section>

      <section className={card}>
        <h3 className="mb-2 text-lg font-extrabold text-navy-800">🖼️ תיק עבודות – השוואה חזותית</h3>
        <Portfolio runs={runs} logs={logs} />
      </section>

      <section className={card}>
        <h3 className="mb-2 text-lg font-extrabold text-navy-800">🎤 הקלטות קול</h3>
        <VoiceClips />
      </section>
    </div>
  );
}
