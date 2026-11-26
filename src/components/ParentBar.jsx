import React, { useState } from 'react';
import { RATINGS, BEHAVIOR_TAGS } from '../data/assessmentData.js';

// Discreet parent logging bar docked at the bottom of assessment task screens.
export default function ParentBar({ result, onChange }) {
  const [open, setOpen] = useState(false);
  const tags = result?.tags || [];
  const toggleTag = (t) => onChange({ tags: tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t] });
  return (
    <div className="safe-bottom border-t-2 border-navy-100 bg-navy-700 px-3 pt-2 text-white no-print">
      {open && (
        <div className="mb-2 rounded-xl bg-navy-800 p-2">
          <div className="mb-2 flex flex-wrap gap-2">
            {BEHAVIOR_TAGS.map((t) => (
              <button key={t} type="button" onClick={() => toggleTag(t)}
                className={`tap rounded-full px-3 py-1 text-sm font-bold ${tags.includes(t) ? 'bg-sun-400 text-navy-900' : 'bg-navy-600 text-white'}`}>{t}</button>
            ))}
          </div>
          <textarea value={result?.note || ''} onChange={(e) => onChange({ note: e.target.value })} rows={2} placeholder="הערה קצרה (לא חובה)"
            className="w-full rounded-lg bg-white p-2 text-sm text-navy-800" />
        </div>
      )}
      <div className="flex items-center gap-2 pb-2">
        <span className="text-xs text-navy-100">הורה:</span>
        {RATINGS.map((r) => (
          <button key={r.id} type="button" onClick={() => onChange({ rating: r.id })}
            className={`tap flex-1 rounded-xl px-2 py-2 text-sm font-bold ${result?.rating === r.id ? 'bg-mint-400 text-navy-900' : 'bg-navy-600 text-white'}`}>{r.label}</button>
        ))}
        <button type="button" onClick={() => setOpen(!open)} aria-label="תיוגים והערה" className="tap rounded-xl bg-navy-600 px-3 py-2 text-sm font-bold">{open ? '▾' : '⋯'}</button>
      </div>
    </div>
  );
}
