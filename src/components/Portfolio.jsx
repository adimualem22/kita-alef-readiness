import React, { useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { PHOTO_LABELS } from '../utils/gemini.js';
import { ratingLabel } from '../data/practiceLabels.js';

const fmt = (iso) => new Date(iso).toLocaleDateString('he-IL');

export default function Portfolio({ runs, logs }) {
  const [zoom, setZoom] = useState(null);
  useBack(!!zoom, () => setZoom(null), 5);
  const keys = Object.keys(PHOTO_LABELS);
  const rows = keys.map((k) => ({ k, items: runs.filter((r) => r.paperStationPhotos?.[k]).map((r) => ({ run: r, photo: r.paperStationPhotos[k] })) })).filter((x) => x.items.length);
  const practicePhotos = logs.filter((l) => l.photo);
  if (!rows.length && !practicePhotos.length) return <p className="text-navy-600">עדיין אין תמונות. תמונות מתחנת הנייר יישמרו כאן להשוואה.</p>;
  const Thumb = ({ photo, caption }) => (
    <button type="button" onClick={() => setZoom({ photo, caption })} className="block text-center">
      <img src={photo.dataUrl} alt={caption} className="h-40 w-full rounded-xl border bg-white object-cover" />
      <span className="mt-1 block text-xs text-navy-600">{caption}</span>
    </button>
  );
  return (
    <div className="flex flex-col gap-5">
      {rows.map(({ k, items }) => (
        <section key={k} className="print-card rounded-2xl bg-white p-3 shadow-sm">
          <h4 className="mb-2 font-extrabold text-navy-800">{PHOTO_LABELS[k]}{items.length > 1 ? ` – מבדק ${items[0].run.runNumber} מול מבדק ${items[items.length - 1].run.runNumber}` : ''}</h4>
          {items.length > 1 ? (
            <div className="grid grid-cols-2 gap-3">
              <Thumb photo={items[0].photo} caption={`מבדק ${items[0].run.runNumber} · ${fmt(items[0].photo.takenAt)}`} />
              <Thumb photo={items[items.length - 1].photo} caption={`מבדק ${items[items.length - 1].run.runNumber} · ${fmt(items[items.length - 1].photo.takenAt)}`} />
            </div>
          ) : <div className="max-w-[50%]"><Thumb photo={items[0].photo} caption={`מבדק ${items[0].run.runNumber} · ${fmt(items[0].photo.takenAt)}`} /></div>}
          {items.length > 2 && (
            <div className="mt-2 flex gap-2 overflow-x-auto">
              {items.slice(1, -1).map(({ run, photo }) => <div key={run.id} className="w-28 shrink-0"><Thumb photo={photo} caption={`מבדק ${run.runNumber}`} /></div>)}
            </div>
          )}
        </section>
      ))}
      {practicePhotos.length > 0 && (
        <section className="rounded-2xl bg-white p-3 shadow-sm">
          <h4 className="mb-2 font-extrabold text-navy-800">מהמשימות היומיות</h4>
          <div className="grid grid-cols-3 gap-2">
            {practicePhotos.map((l) => <Thumb key={l.id} photo={{ dataUrl: l.photo.dataUrl || l.photo }} caption={`${l.title} · ${fmt(l.completedAt)} · ${ratingLabel(l.rating)}`} />)}
          </div>
        </section>
      )}
      {zoom && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 p-4 no-print" onClick={() => setZoom(null)} role="dialog">
          <img src={zoom.photo.dataUrl} alt={zoom.caption} className="max-h-[80vh] max-w-full rounded-xl" />
          <p className="mt-2 text-white">{zoom.caption} · לחצו לסגירה</p>
        </div>
      )}
    </div>
  );
}
