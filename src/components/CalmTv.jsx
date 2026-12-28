import React, { useEffect, useState } from 'react';
import { useBack } from '../hooks/useBack.js';
import { useApp } from '../context/AppContext.jsx';
import { useHebrewTTS } from '../hooks/useHebrewTTS.js';
import { tapSound } from '../utils/sfx.js';
import cave from '../assets/dino/cave.webp';
import valley from '../assets/dino/valley.webp';
import Painted, { bobOf, DINOS, Guide } from './Painted.jsx';
import ScriptBox from './ScriptBox.jsx';
import Valley, { hostOf } from './Valley.jsx';

const SHOW = 5; // dinosaurs in one show
const EACH = 13000; // ms for one dinosaur to stroll by

// The calm corner: a quiet television in the cave. One dinosaur after another strolls across the screen, and a light
// under the television shows how much of the show is left. Nothing is asked of the child, who alone decides when to go.
export default function CalmTv({ back = 'סיימתי לנוח', onBack }) {
  const { profile } = useApp();
  const { speak, stop } = useHebrewTTS();
  const [k, setK] = useState(0);
  const night = k >= SHOW;
  const me = hostOf(profile);
  const cast = [me, ...DINOS.filter((d) => d !== me)];
  const leave = () => { stop(); onBack(); };
  useBack(true, leave, 5);

  useEffect(() => {
    const t = setTimeout(() => speak('מֻתָּר לָנוּחַ. אֶפְשָׁר פָּשׁוּט לִרְאוֹת אֶת הַדִּינוֹזָאוּרִים.'), 400);
    return () => { clearTimeout(t); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (night) return undefined;
    const t = setTimeout(() => setK(k + 1), EACH);
    return () => clearTimeout(t);
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Valley picture={cave} className="cave calm" pose="idle" data-testid="calm-tv" data-night={night}>
      <div className="calm-tv absolute z-10">
        <div className="absolute inset-0"><Painted strip="drums" frame={4} /></div>
        <div className="calm-screen absolute overflow-hidden">
          <img src={valley} alt="" draggable="false" className="calm-land absolute max-w-none" />
          {!night && <div key={k} className="calm-walk absolute" style={{ animationDuration: `${EACH}ms` }}><div className={`h-full w-full ${bobOf(cast[k])}`} style={{ animationDuration: '1.6s' }}><Guide id={cast[k]} pose="walk" /></div></div>}
          <div className={`absolute inset-0 flex items-start justify-around bg-[#101a44] pt-2 text-2xl transition-opacity duration-[3000ms] ${night ? 'opacity-75' : 'opacity-0'}`} aria-hidden><span>⭐</span><span className="text-4xl">🌙</span><span>⭐</span></div>
        </div>
      </div>
      <div className="calm-lights absolute z-20 flex justify-center gap-3" aria-hidden>
        {Array.from({ length: SHOW }, (_, i) => <span key={i} className={`h-4 w-4 rounded-full transition-colors duration-1000 ${i < k ? 'bg-white/25' : 'bg-[#ffcf4d]'}`} />)}
      </div>
      <div dir="rtl" className="calm-title pointer-events-none absolute z-30 flex flex-col items-center gap-1 text-center">
        <ScriptBox />
        <h2 className="rounded-3xl bg-white/85 px-5 py-2 text-xl font-extrabold text-navy-800">{night ? 'לילה טוב, דינוזאורים 🌙' : 'פינת הרוגע'}</h2>
      </div>
      <div dir="rtl" className="calm-next absolute z-40 flex items-center justify-center gap-2">
        {night && <button type="button" onClick={() => { tapSound(); setK(0); }} className="tap pop h-14 whitespace-nowrap rounded-2xl bg-white/95 px-4 text-lg font-bold text-navy-700 shadow-lg">📺 שוב</button>}
        <button type="button" onClick={() => { tapSound(); leave(); }} className="tap h-14 whitespace-nowrap rounded-2xl bg-mint-400 px-5 text-xl font-bold text-white shadow-lg">{back} ➜</button>
      </div>
    </Valley>
  );
}
