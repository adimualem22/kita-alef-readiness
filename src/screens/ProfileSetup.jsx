import React, { useState } from 'react';

export const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];

export function ProfileForm({ initial, onSave, submitLabel }) {
  const now = new Date().getFullYear();
  const [f, setF] = useState({ firstName: '', birthMonth: '', birthYear: String(now - 6), teacherNotes: '', ...initial });
  const ok = f.firstName.trim() && f.birthMonth && f.birthYear;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const inp = 'w-full rounded-xl border-2 border-navy-100 bg-white p-3 text-lg';
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (ok) onSave({ ...f, firstName: f.firstName.trim(), birthMonth: Number(f.birthMonth), birthYear: Number(f.birthYear), cohort: Number(f.birthMonth) >= 9 ? 'young' : 'older' }); }} className="flex flex-col gap-3 text-right">
      <label className="font-bold text-navy-700">שם פרטי<input className={inp} value={f.firstName} onChange={set('firstName')} autoComplete="off" /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="font-bold text-navy-700">חודש לידה
          <select className={inp} value={f.birthMonth} onChange={set('birthMonth')}><option value="">בחרו</option>{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
        </label>
        <label className="font-bold text-navy-700">שנת לידה
          <select className={inp} value={f.birthYear} onChange={set('birthYear')}>{Array.from({ length: 6 }, (_, i) => now - 8 + i).map((y) => <option key={y} value={y}>{y}</option>)}</select>
        </label>
      </div>
      <label className="font-bold text-navy-700">הערות הגננת (לא חובה)<textarea className={inp} rows={3} value={f.teacherNotes} onChange={set('teacherNotes')} /></label>
      <button type="submit" disabled={!ok} className="tap rounded-xl bg-sky-500 py-3 text-xl font-bold text-white disabled:opacity-40">{submitLabel}</button>
    </form>
  );
}

export default function ProfileSetup({ onSave }) {
  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-center gap-4 p-6">
      <div className="text-center">
        <div className="floaty text-7xl">🎒</div>
        <h1 className="mt-2 text-3xl font-extrabold text-navy-800">הדרך לכיתה א׳</h1>
        <p className="mt-2 text-navy-600">כלי ביתי להערכה, מעקב ותרגול מוכנות ובשלות לכיתה א׳ – לפי ציפיות משרד החינוך לסוף גן חובה. הנתונים נשמרים במכשיר בלבד.</p>
      </div>
      <div className="rounded-3xl bg-white p-4 shadow"><ProfileForm onSave={onSave} submitLabel="מתחילים" /></div>
    </div>
  );
}
