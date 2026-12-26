import React, { useState } from 'react';
import { CHARACTERS, getCharacter, isCharacter } from '../data/characters.js';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import Hero from './Hero.jsx';
import ScriptBox from './ScriptBox.jsx';
import { tapSound, successChime } from '../utils/sfx.js';

export default function CharacterPicker({ current, onChoose, onCancel }) {
  const { speak, speakAuto } = useHebrewTTS();
  const [sel, setSel] = useState(isCharacter(current) ? current : null);
  React.useEffect(() => { const t = setTimeout(() => speakAuto('אֵיזֶה דִּינוֹזָאוּר יֵצֵא אִתְּכֶם לַמַּסָּע?'), 300); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="child-zone mx-auto max-w-lg px-4 pb-8 pt-6 text-center">
      <ScriptBox />
      <h1 className="mb-1 text-3xl font-extrabold text-navy-800">בוחרים דינוזאור!</h1>
      <p className="mb-4 text-navy-600">מי יוצא איתנו למסע לכיתה א׳?</p>
      <div className="grid grid-cols-2 gap-3">
        {CHARACTERS.map((c, i) => (
          <button key={c.id} type="button" onClick={() => { tapSound(); setSel(c.id); speak(c.nameN); }}
            className={`tap flex flex-col items-center rounded-3xl ${i ? '' : 'col-span-2'} border-4 bg-white p-3 shadow-md active:scale-95 ${sel === c.id ? 'border-sun-400 bg-sun-100 pop' : 'border-transparent'}`}>
            <Hero id={c.id} size={92} mood={sel === c.id ? 'cheer' : 'idle'} />
            <span className="mt-1 text-lg font-extrabold text-navy-800">{c.name}</span>
          </button>
        ))}
      </div>
      <button type="button" disabled={!sel} onClick={() => { successChime(); speak(`${getCharacter(sel).nameN} בָּא אִתְּכֶם לַמַּסָּע!`); onChoose(sel); }}
        className={`tap mt-5 w-full rounded-3xl bg-mint-500 py-4 text-2xl font-extrabold text-white shadow-lg disabled:opacity-40 ${sel ? 'sticky bottom-0 z-20' : ''}`}>בוחרים בו! 🚀</button>
      {onCancel && <button type="button" onClick={onCancel} className="mt-3 text-navy-600 underline">ביטול</button>}
    </div>
  );
}
