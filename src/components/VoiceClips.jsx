import React, { useEffect, useRef, useState } from 'react';
import * as db from '../utils/storageDB.js';

// Parent-side list of the child's "say it out loud" recordings. Stored on this device only.
export default function VoiceClips() {
  const [clips, setClips] = useState(null);
  const [urls, setUrls] = useState({});
  const urlsRef = useRef({});
  const revokeAll = () => { Object.values(urlsRef.current).forEach(URL.revokeObjectURL); urlsRef.current = {}; };
  const load = () => db.getClips().then((c) => {
    const shown = c.slice(0, 12);
    revokeAll();
    urlsRef.current = Object.fromEntries(shown.map((x) => [x.id, URL.createObjectURL(x.blob)]));
    setUrls(urlsRef.current); setClips(shown);
  }).catch(() => setClips([]));
  useEffect(() => { load(); return revokeAll; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (clips === null) return null;
  return (
    <div>
      <p className="mb-2 text-sm text-navy-600">הקלטות קצרות שהילד/ה אמרו בקול במהלך המשחק. ההקלטות נשמרות במכשיר בלבד, אינן נכללות בקובץ הגיבוי, ואינן מוערכות אוטומטית – ההקשבה והשיפוט שלכם.</p>
      {!clips.length && <p className="text-navy-600">עדיין אין הקלטות.</p>}
      <div className="flex flex-col gap-2">
        {clips.map((c) => (
          <div key={c.id} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2">
            <div className="w-24 shrink-0 text-sm"><div className="font-bold text-navy-800">{c.word}</div><div className="text-xs text-navy-600">{new Date(c.createdAt).toLocaleDateString('he-IL')}</div></div>
            <audio controls src={urls[c.id]} className="h-9 min-w-0 flex-1" />
            <button type="button" aria-label="מחיקת הקלטה" onClick={async () => { await db.deleteClip(c.id); load(); }} className="tap rounded-lg bg-white px-2 py-1 text-sm">🗑️</button>
          </div>
        ))}
      </div>
    </div>
  );
}
