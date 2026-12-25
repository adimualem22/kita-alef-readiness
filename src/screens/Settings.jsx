import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { ProfileForm } from './ProfileSetup.jsx';
import { getCohort } from '../utils/analysis.js';
import { getPrefs, setPrefs } from '../utils/prefs.js';
import { downloadBackup, validateBackup, restoreBackup } from '../utils/backup.js';
import { useHebrewTTS, usePrefs } from '../hooks/useHebrewTTS.js';
import InstallBanner from '../components/InstallBanner.jsx';
import { successChime } from '../utils/sfx.js';

const card = 'rounded-2xl bg-white p-4 shadow-sm';
const h = 'mb-2 text-lg font-extrabold text-navy-800';

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between py-2">
      <span className="font-medium text-navy-700">{label}</span>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-6 w-6" />
    </label>
  );
}

function AudioSection() {
  const t = useHebrewTTS();
  const prefs = usePrefs();
  const [result, setResult] = useState('');
  const test = async () => {
    setResult('בודק…');
    const r = await t.testVoice();
    setResult(r.mode === 'voice' ? '✅ הקול העברי עובד היטב.' : '⚠️ לא נמצא קול עברי פעיל במכשיר. האפליקציה תעבור למצב "קריינות הורה" – ההורה מקריא את הטקסט שמופיע על המסך.');
  };
  return (
    <section className={card}>
      <h3 className={h}>🔊 הגדרות קול</h3>
      <p className="mb-2 text-sm text-navy-600">{!t.ready ? 'מחפש קולות…' : t.heVoices.length ? `נמצאו ${t.heVoices.length} קולות בעברית.` : 'לא נמצא קול עברי במכשיר.'}</p>
      {t.heVoices.length > 1 && (
        <select value={prefs.voiceURI || t.heVoices[0].voiceURI} onChange={(e) => t.setVoice(e.target.value)} className="mb-2 w-full rounded-xl border-2 border-navy-100 p-2">
          {t.heVoices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}
        </select>
      )}
      <button type="button" onClick={test} className="tap w-full rounded-xl bg-sky-500 py-3 text-lg font-bold text-white">🔊 בדוק קול עברי</button>
      {result && <p className="mt-2 text-sm text-navy-700">{result}</p>}
      {t.ready && t.noVoice && (
        <div className="mt-3 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-navy-800">
          <b>איך מתקינים קול עברי של Google באנדרואיד:</b><br />
          הגדרות המכשיר ← ניהול כללי / מערכת ← פלט טקסט לדיבור (TTS) ← מנוע Google ← התקנת נתונים קוליים ← עברית.<br />
          לאחר ההתקנה סגרו ופתחו את האפליקציה ולחצו שוב על "בדוק קול עברי".
        </div>
      )}
      <Toggle label="הקראה אוטומטית" checked={prefs.autoRead} onChange={(v) => setPrefs({ autoRead: v })} />
      <Toggle label="אפקטים קוליים" checked={prefs.sfx} onChange={(v) => { setPrefs({ sfx: v }); if (v) setTimeout(successChime, 50); }} />
    </section>
  );
}

function ApiSection() {
  const [val, setVal] = useState(getPrefs().geminiKey);
  const [saved, setSaved] = useState(false);
  return (
    <section className={card}>
      <h3 className={h}>✨ ניתוח AI (Gemini)</h3>
      <p className="mb-2 text-sm text-navy-600">המפתח נשמר רק במכשיר הזה (localStorage), נשלח ישירות ל־Google, ואינו נכלל בקובץ הגיבוי. בלי מפתח האפליקציה פועלת עם ניתוח מקומי.</p>
      <input type="password" value={val} onChange={(e) => { setVal(e.target.value); setSaved(false); }} placeholder="מפתח API של Gemini" dir="ltr" className="w-full rounded-xl border-2 border-navy-100 p-3" autoComplete="off" />
      <div className="mt-2 flex gap-2">
        <button type="button" onClick={() => { setPrefs({ geminiKey: val.trim() }); setSaved(true); }} className="tap rounded-xl bg-navy-700 px-5 py-2 font-bold text-white">שמירה</button>
        <button type="button" onClick={() => { setVal(''); setPrefs({ geminiKey: '' }); setSaved(false); }} className="tap rounded-xl bg-navy-50 px-5 py-2 font-bold text-navy-700">הסרה</button>
        {saved && <span className="self-center text-sm text-emerald-700">נשמר ✔</span>}
      </div>
    </section>
  );
}

function BackupSection() {
  const { reload } = useApp();
  const prefs = usePrefs();
  const fileRef = useRef(null);
  const [pending, setPending] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const exportNow = async () => { setBusy(true); try { await downloadBackup(); setMsg('הגיבוי הורד למכשיר ✔'); } catch { setMsg('הייצוא נכשל. נסו שוב.'); } finally { setBusy(false); } };
  const pick = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    const v = validateBackup(await f.text());
    if (!v.ok) { setPending(null); setMsg(v.error); return; }
    setMsg(''); setPending(v);
  };
  const restore = async () => {
    setBusy(true);
    try { await restoreBackup(pending.backup); await reload(); setMsg('הנתונים שוחזרו בהצלחה ✔'); setPending(null); } catch { setMsg('השחזור נכשל. הנתונים הקיימים לא שונו במלואם – נסו שוב.'); } finally { setBusy(false); }
  };
  return (
    <section className={card}>
      <h3 className={h}>💾 גיבוי ושחזור</h3>
      <p className="mb-2 text-sm text-navy-600">תאריך גיבוי אחרון: <b>{prefs.lastBackupAt ? new Date(prefs.lastBackupAt).toLocaleString('he-IL') : 'עדיין לא בוצע'}</b></p>
      <button type="button" disabled={busy} onClick={exportNow} className="tap w-full rounded-xl bg-navy-700 py-3 text-lg font-bold text-white disabled:opacity-50">ייצוא גיבוי מלא</button>
      <p className="mt-1 text-xs text-navy-600">מטעמי אבטחה, מפתח ה-API אינו נשמר בקובץ הגיבוי.</p>
      <p className="mt-1 text-xs text-navy-600">הקלטות הקול של הילד/ה נשארות במכשיר בלבד ואינן נכללות בגיבוי (שחזור מגיבוי ינקה אותן).</p>
      <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="tap mt-3 w-full rounded-xl bg-navy-50 py-3 text-lg font-bold text-navy-700">שחזור מקובץ גיבוי</button>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={pick} />
      {pending && (
        <div className="mt-3 rounded-xl border-2 border-sky-300 bg-sky-50 p-3">
          <p className="font-bold text-navy-800">נמצא גיבוי מתאריך {new Date(pending.summary.exportedAt).toLocaleDateString('he-IL')}: {pending.summary.childName}, {pending.summary.runs} מבדקים, {pending.summary.photos} תמונות, {pending.summary.logs} פעילויות.</p>
          <p className="my-2 text-sm text-orange-800">השחזור יחליף את כל הנתונים הקיימים במכשיר. להמשיך?</p>
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={restore} className="tap rounded-xl bg-sky-500 px-5 py-2 font-bold text-white">כן, שחזר</button>
            <button type="button" onClick={() => setPending(null)} className="tap rounded-xl bg-white px-5 py-2 font-bold text-navy-700">ביטול</button>
          </div>
        </div>
      )}
      {msg && <p className="mt-2 text-sm font-medium text-navy-800" role="status">{msg}</p>}
    </section>
  );
}

function ResetSection() {
  const { resetAll } = useApp();
  const [step, setStep] = useState(0);
  return (
    <section className={`${card} border border-orange-200`}>
      <h3 className={h}>⚠️ איפוס</h3>
      {step === 0 && <button type="button" onClick={() => setStep(1)} className="tap rounded-xl bg-orange-100 px-5 py-2 font-bold text-orange-800">אפס הכל</button>}
      {step === 1 && (
        <div>
          <p className="mb-2 text-navy-700">האיפוס ימחק את כל המבדקים, התמונות והתרגול מהמכשיר. מומלץ לייצא גיבוי קודם. בטוחים?</p>
          <div className="flex gap-2"><button type="button" onClick={() => setStep(2)} className="tap rounded-xl bg-orange-500 px-5 py-2 font-bold text-white">כן, המשך</button><button type="button" onClick={() => setStep(0)} className="tap rounded-xl bg-navy-50 px-5 py-2 font-bold">ביטול</button></div>
        </div>
      )}
      {step === 2 && (
        <div>
          <p className="mb-2 font-bold text-orange-800">אישור אחרון – לא ניתן לשחזר!</p>
          <div className="flex gap-2"><button type="button" onClick={async () => { await resetAll(); setStep(0); }} className="tap rounded-xl bg-red-700 px-5 py-2 font-bold text-white">מחיקה סופית</button><button type="button" onClick={() => setStep(0)} className="tap rounded-xl bg-navy-50 px-5 py-2 font-bold">ביטול</button></div>
        </div>
      )}
    </section>
  );
}

export default function Settings() {
  const { profile, saveProfile } = useApp();
  const [saved, setSaved] = useState(false);
  const c = getCohort(profile);
  return (
    <div className="flex flex-col gap-4 text-right">
      <InstallBanner />
      <section className={card}>
        <h3 className={h}>👦 פרופיל הילד/ה</h3>
        <p className="mb-2 text-sm text-navy-600">{c.label}{c.ageText ? ` · גיל ${c.ageText}` : ''}</p>
        <ProfileForm initial={{ ...profile, birthMonth: String(profile.birthMonth), birthYear: String(profile.birthYear) }} submitLabel="שמירת פרופיל" onSave={async (p) => { await saveProfile(p); setSaved(true); }} />
        {saved && <p className="mt-2 text-sm text-emerald-700">הפרופיל נשמר ✔</p>}
      </section>
      <AudioSection />
      <ApiSection />
      <BackupSection />
      <ResetSection />
    </div>
  );
}
