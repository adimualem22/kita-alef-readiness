import React, { useEffect, useRef, useState } from 'react';
import * as db from '../utils/storageDB.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound, successChime, sparkle } from '../utils/sfx.js';

const MAX_MS = 5000;
const pickMime = () => {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported?.(m)) || '';
};

// "Say it out loud": records up to 5s, plays it back to the child, stores a clip for the parent.
// Never scores pronunciation and never blocks: skip / no-microphone both continue the game.
export default function VoiceSay({ word, wordN, itemId, onFinish }) {
  const { speak, stop } = useHebrewTTS();
  const [phase, setPhase] = useState('idle'); // idle | rec | done | nomic
  const [url, setUrl] = useState(null);
  const recRef = useRef(null);
  const streamRef = useRef(null);
  const timer = useRef(null);
  const audioRef = useRef(null);
  const alive = useRef(true);

  const releaseMic = () => { streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; };
  useEffect(() => { alive.current = true; return () => { alive.current = false; clearTimeout(timer.current); try { recRef.current?.state === 'recording' && recRef.current.stop(); } catch { /* ignore */ } releaseMic(); }; }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const start = async () => {
    tapSound(); stop();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') { setPhase('nomic'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      streamRef.current = stream;
      const mime = pickMime();
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks = [];
      rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
      rec.onstop = () => {
        releaseMic();
        if (!alive.current) return;
        const blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' });
        if (!blob.size) { setPhase('nomic'); return; }
        setUrl(URL.createObjectURL(blob)); setPhase('done'); successChime(); sparkle();
        db.addClip({ id: `clip-${Date.now().toString(36)}`, createdAt: new Date().toISOString(), word, itemId, mime: blob.type, blob }).catch(() => {});
      };
      recRef.current = rec; rec.start(); setPhase('rec');
      timer.current = setTimeout(() => { try { rec.state === 'recording' && rec.stop(); } catch { /* ignore */ } }, MAX_MS);
    } catch { if (alive.current) setPhase('nomic'); }
  };
  const stopNow = () => { clearTimeout(timer.current); try { recRef.current?.state === 'recording' && recRef.current.stop(); } catch { /* ignore */ } };

  return (
    <div className="mt-4 rounded-3xl border-4 border-sky-200 bg-white p-4 text-center shadow-lg pop">
      <div className="text-5xl">🎤</div>
      <h3 className="my-1 text-2xl font-extrabold text-navy-800">עכשיו תגידו בקול: {word}</h3>
      {phase === 'idle' && (
        <>
          <button type="button" onClick={() => speak(wordN)} className="tap mr-1 rounded-full bg-sky-100 px-4 py-2 font-bold text-sky-700">🔊 שומעים איך אומרים</button>
          <div className="mt-3 flex flex-col gap-2">
            <button type="button" onClick={start} className="tap rounded-2xl bg-sun-500 py-3 text-xl font-extrabold text-white shadow-md active:scale-95">🔴 מקליטים!</button>
            <button type="button" onClick={onFinish} className="tap text-sm text-slate-500 underline">לא עכשיו, ממשיכים</button>
          </div>
        </>
      )}
      {phase === 'rec' && (
        <>
          <p className="mb-2 animate-pulse text-lg font-bold text-red-500">מקשיבים… דברו עכשיו</p>
          <button type="button" onClick={stopNow} className="tap rounded-2xl bg-navy-700 px-8 py-3 text-xl font-extrabold text-white shadow-md">סיימתי ✔</button>
        </>
      )}
      {phase === 'done' && (
        <>
          <p className="mb-2 text-lg font-bold text-mint-500">וואו, שמעתי אתכם! 🌟</p>
          <audio ref={audioRef} src={url} className="hidden" />
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => { tapSound(); audioRef.current?.play(); }} className="tap rounded-full bg-sky-100 px-6 py-3 text-lg font-bold text-sky-700">▶ שומעים את עצמנו</button>
            <button type="button" onClick={onFinish} className="tap rounded-2xl bg-mint-400 py-3 text-xl font-extrabold text-white shadow-md active:scale-95">ממשיכים ➜</button>
          </div>
        </>
      )}
      {phase === 'nomic' && (
        <>
          <p className="mb-2 text-navy-700">אין גישה למיקרופון, אבל אפשר להגיד בקול רם בכל זאת! 😊</p>
          <button type="button" onClick={onFinish} className="tap rounded-2xl bg-mint-400 px-8 py-3 text-xl font-extrabold text-white shadow-md">אמרתי! ממשיכים ➜</button>
        </>
      )}
    </div>
  );
}
