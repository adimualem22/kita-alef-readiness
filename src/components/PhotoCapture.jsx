import React, { useRef, useState } from 'react';
import { compressImage } from '../utils/imageUtils.js';

// Paper Station camera capture: client-side compression (max 1024px, JPEG 0.8), preview and retake.
export default function PhotoCapture({ photo, onChange, label = 'צלמו את הדף' }) {
  const camRef = useRef(null);
  const galRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handle = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true); setErr('');
    try {
      const dataUrl = await compressImage(file, { maxWidth: 1024, quality: 0.8 });
      onChange({ dataUrl, takenAt: new Date().toISOString() });
    } catch { setErr('לא הצלחנו לעבד את התמונה. נסו לצלם שוב.'); } finally { setBusy(false); }
  };

  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm">
      {photo ? (
        <div className="flex items-center gap-3">
          <img src={photo.dataUrl} alt="תצוגה מקדימה של הדף" className="h-28 w-28 rounded-xl border object-cover" />
          <div className="flex flex-col gap-2">
            <span className="font-bold text-mint-500">✔ התמונה נשמרה</span>
            <button type="button" onClick={() => camRef.current?.click()} className="tap rounded-xl bg-sky-100 px-4 py-2 font-bold text-sky-700">📷 צילום מחדש</button>
            <button type="button" onClick={() => onChange(null)} className="text-sm text-slate-500 underline">הסרת התמונה</button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => camRef.current?.click()} disabled={busy} className="tap rounded-2xl bg-sky-400 px-5 py-3 text-lg font-bold text-white shadow active:scale-95">
            📷 {busy ? 'מעבד…' : label}
          </button>
          <button type="button" onClick={() => galRef.current?.click()} disabled={busy} className="tap rounded-2xl bg-sky-100 px-4 py-3 font-bold text-sky-700">🖼️ מהגלריה</button>
        </div>
      )}
      {err && <p className="mt-2 text-sm text-amber-700">{err}</p>}
      <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handle} />
      <input ref={galRef} type="file" accept="image/*" className="hidden" onChange={handle} />
    </div>
  );
}
