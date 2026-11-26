import React, { useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { DOMAINS, DOMAIN_ORDER } from '../data/assessmentData.js';
import { statusTone } from '../utils/analysis.js';
import { generateAiReport, GeminiError } from '../utils/gemini.js';
import { chatSummary } from '../utils/summaryText.js';
import { getPrefs } from '../utils/prefs.js';
import { PHOTO_LABELS } from '../utils/gemini.js';

const TONE = { ok: 'bg-mint-100 text-emerald-800', mid: 'bg-sun-100 text-amber-800', low: 'bg-orange-100 text-orange-800' };
const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString('he-IL') : '');

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } ta.remove(); return ok;
  }
}

export default function ReportView({ run }) {
  const { runs, logs, profile, attachAiReport, adoptReportPlan } = useApp();
  const [which, setWhich] = useState(run.aiReport ? 'ai' : 'local');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const prevRun = [...runs].filter((r) => r.status === 'completed' && r.runNumber < run.runNumber).pop() || null;
  const report = which === 'ai' && run.aiReport ? run.aiReport : run.localReport;
  if (!report) return <p>לדוח זה אין נתונים. השלימו את המבדק כדי לראות דוח.</p>;
  const key = getPrefs().geminiKey;

  const analyze = async () => {
    setBusy(true); setError(''); setStatus('שולח ל־Gemini…');
    try {
      const r = await generateAiReport({ apiKey: key, run, prevRun, profile, logs, localReport: run.localReport, onStatus: setStatus });
      await attachAiReport(run.id, r);
      setWhich('ai');
    } catch (e) { setError(e instanceof GeminiError ? e.message : 'אירעה תקלה בלתי צפויה בניתוח. הדוח המקומי עדיין זמין.'); } finally { setBusy(false); setStatus(''); }
  };
  const copy = async () => { const ok = await copyText(chatSummary({ run, prevRun, profile, logs })); setCopied(ok ? 'הסיכום הועתק! הדביקו אותו בשיחה עם ה־AI יחד עם תמונות דף העבודה.' : 'ההעתקה נכשלה. נסו שוב.'); };
  const card = 'print-card rounded-2xl bg-white p-4 shadow-sm';

  return (
    <div className="flex flex-col gap-4 text-right">
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="flex gap-2">
          {['local', 'ai'].map((w) => (
            <button key={w} type="button" disabled={w === 'ai' && !run.aiReport} onClick={() => setWhich(w)}
              className={`tap rounded-full px-4 py-1 text-sm font-bold disabled:opacity-40 ${which === w ? 'bg-navy-700 text-white' : 'bg-white text-navy-700'}`}>{w === 'ai' ? 'ניתוח Gemini' : 'ניתוח מקומי'}</button>
          ))}
        </div>
        <button type="button" onClick={() => window.print()} className="tap rounded-xl bg-white px-4 py-2 font-bold text-navy-700 shadow">🖨️ הדפסה / PDF</button>
      </div>

      <header className={card}>
        <h2 className="text-2xl font-extrabold text-navy-800">דוח מבדק {run.runNumber}{prevRun ? ' (השוואה למבדק קודם)' : ' (בסיס)'}</h2>
        <p className="text-sm text-navy-600">{fmt(run.completedAt)} · גרסה {run.itemSetVersion === 'A' ? 'א׳' : 'ב׳'} · {report.source === 'gemini' ? `נוצר על ידי Gemini (${report.model})` : 'נוצר מקומית ללא AI'} · {profile?.firstName}</p>
      </header>

      <div className="grid gap-3">
        {DOMAIN_ORDER.map((d) => {
          const s = report.domainSummaries[d];
          return (
            <section key={d} className={card}>
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-lg font-extrabold" style={{ color: DOMAINS[d].color }}>{DOMAINS[d].icon} {DOMAINS[d].label}</h3>
                <span className={`rounded-full px-3 py-1 text-sm font-bold ${TONE[statusTone(s.status)]}`}>{s.status}</span>
              </div>
              <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full" style={{ width: `${s.indicator}%`, background: DOMAINS[d].color }} /></div>
              <p className="leading-relaxed text-navy-700">{s.analysis}</p>
              {s.changeFromPrevious && <p className="mt-2 rounded-lg bg-sky-50 p-2 text-sm text-sky-900">📈 {s.changeFromPrevious}</p>}
            </section>
          );
        })}
      </div>

      {report.strengthsToPreserve?.length > 0 && (
        <section className={card}>
          <h3 className="mb-2 text-lg font-extrabold text-navy-800">💪 חוזקות לשמר</h3>
          <ul className="flex flex-col gap-2">{report.strengthsToPreserve.map((s, i) => <li key={i}><b>{s.title}</b>{s.howToNurture ? ` – ${s.howToNurture}` : ''}</li>)}</ul>
        </section>
      )}

      <section className={card}>
        <h3 className="mb-2 text-lg font-extrabold text-navy-800">🎯 מה לחזק</h3>
        <h4 className="mb-1 font-bold text-navy-600">במשחק ובתרגול בבית</h4>
        {report.areasToImprove.homePlayFocus.length ? <ul className="mb-3 list-disc pr-5">{report.areasToImprove.homePlayFocus.map((s, i) => <li key={i}><b>{s.title}</b>{s.detail ? ` – ${s.detail}` : ''}</li>)}</ul> : <p className="mb-3 text-navy-600">לא זוהו תחומים הדורשים חיזוק מיוחד.</p>}
        <h4 className="mb-1 font-bold text-navy-600">כדאי לשוחח עם הגננת / איש מקצוע</h4>
        {report.areasToImprove.teacherOrSpecialistCheck.length ? <ul className="list-disc pr-5">{report.areasToImprove.teacherOrSpecialistCheck.map((s, i) => <li key={i}><b>{s.who}</b> – {s.reason}</li>)}</ul> : <p className="text-navy-600">לא עלו סימנים הדורשים הפניה כרגע.</p>}
      </section>

      <section className={card}>
        <h3 className="mb-1 text-lg font-extrabold text-navy-800">🗓️ הקשר גילאי ולוח זמנים</h3>
        <p className="leading-relaxed text-navy-700">{report.cohortAndTimelineNote}</p>
      </section>

      <section className={card}>
        <h3 className="mb-2 text-lg font-extrabold text-navy-800">🎲 פעילויות מותאמות ({report.personalizedActivities.length})</h3>
        <ul className="grid gap-1 sm:grid-cols-2">{report.personalizedActivities.map((a) => <li key={a.id} className="rounded-lg bg-slate-50 p-2 text-sm">{a.icon} <b>{a.title}</b> <span className="text-navy-600">· {DOMAINS[a.domain].short}</span></li>)}</ul>
        <button type="button" onClick={() => adoptReportPlan(run.id)} className="tap mt-3 rounded-xl bg-navy-700 px-4 py-2 font-bold text-white no-print">הפעלת התוכנית הזו בתרגול היומי</button>
      </section>

      {Object.keys(run.paperStationPhotos || {}).length > 0 && (
        <section className={`${card} print-only`}>
          <h3 className="mb-2 font-extrabold">תמונות מתחנת הנייר</h3>
          <div className="grid grid-cols-3 gap-2">{Object.entries(run.paperStationPhotos).map(([k, p]) => <figure key={k}><img src={p.dataUrl} alt={PHOTO_LABELS[k]} /><figcaption className="text-xs">{PHOTO_LABELS[k]}</figcaption></figure>)}</div>
        </section>
      )}

      <section className="no-print flex flex-col gap-2 rounded-2xl bg-navy-50 p-4">
        <h3 className="font-extrabold text-navy-800">ניתוח מתקדם</h3>
        {key ? (
          <button type="button" disabled={busy} onClick={analyze} className="tap rounded-xl bg-sky-500 py-3 text-lg font-bold text-white disabled:opacity-50">{busy ? status || 'מנתח…' : run.aiReport ? '🔄 ניתוח חוזר עם Gemini' : '✨ נתח עם Gemini (כולל תמונות)'}</button>
        ) : <p className="text-sm text-navy-600">להפעלת ניתוח AI הזינו מפתח Gemini בהגדרות. אפשר גם להעתיק את הסיכום ולהדביק בכל צ׳אט.</p>}
        {error && <p className="rounded-lg bg-orange-50 p-2 text-sm text-orange-800">{error}</p>}
        <button type="button" onClick={copy} className="tap rounded-xl bg-white py-3 font-bold text-navy-700 shadow">📋 העתק סיכום מלא להדבקה ב-Chat</button>
        {copied && <p className="text-sm text-emerald-700">{copied}</p>}
        <p className="text-xs text-navy-600">בניתוח AI נשלחים נתוני המבדק והתמונות לשירות Gemini של Google (ללא שם הילד). אין לשלוח אם אינכם מעוניינים בכך.</p>
      </section>
    </div>
  );
}
