import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { drumHit, tapSound } from '../../utils/sfx.js';
import meadow from '../../assets/dino/meadow.webp';
import { Guide } from '../Painted.jsx';
import { hostOf } from '../Valley.jsx';
import PlayStage from './PlayStage.jsx';
import { useRounds } from './useRounds.js';

const HEIGHT = 8; // blocks in a tower; the dinosaur puts the first one
const WAITS = [2500, 2500, 3500, 4500]; // the dinosaur's turn takes a little longer each time
const COLORS = ['#ef8354', '#5aa9e6', '#7bc96f', '#f4c542', '#b07fd8', '#f08bb4', '#4fc1b0', '#ff9f43'];

// My turn, your turn: the child and the dinosaur build a tower together. A ring shows how long the dinosaur's turn
// lasts, so waiting has an end that can be seen. A tap in the dinosaur's turn only gets a kind reminder.
export default function TurnGame(props) {
  const { profile } = useApp();
  const g = useRounds({ ...props, total: 1 });
  const [blocks, setBlocks] = useState(0);
  const full = blocks >= HEIGHT;
  const his = !full && blocks % 2 === 0;
  const wait = WAITS[blocks / 2] || 0;
  const say = 'בּוֹנִים מִגְדָּל בְּיַחַד. פַּעַם הַדִּינוֹזָאוּר, וּפַעַם אַתֶּם. כְּשֶׁזֶּה הַתּוֹר שֶׁלּוֹ, מְחַכִּים.';
  const place = (next) => { drumHit(); setBlocks(next); };
  useEffect(() => {
    if (full) { g.solve('אֵיזֶה מִגְדָּל גָּבוֹהַּ! בָּנִינוּ אוֹתוֹ בְּיַחַד, כָּל אֶחָד בְּתוֹרוֹ.'); return undefined; }
    if (!his) { g.speakAuto('עַכְשָׁו הַתּוֹר שֶׁלָּכֶם!'); return undefined; }
    g.speakAuto(blocks ? 'עַכְשָׁו הַתּוֹר שֶׁל הַדִּינוֹזָאוּר.' : say);
    const t = setTimeout(() => place(blocks + 1), blocks ? wait : 6500);
    return () => clearTimeout(t);
  }, [blocks, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const tap = () => { if (full) return; if (his) { tapSound(); g.speak('עוֹד רֶגַע. עַכְשָׁו הַתּוֹר שֶׁל הַדִּינוֹזָאוּר.'); } else place(blocks + 1); };
  const ring = (on, label, inside) => (
    <div className={`flex flex-col items-center transition ${on ? 'scale-110' : 'opacity-50'}`}>
      <div className={`play-who relative rounded-full bg-white/90 p-1 ${on ? 'ring-4 ring-sun-400' : ''}`}>{inside}</div>
      <span className="mt-1 rounded-full bg-white/90 px-2 text-sm font-extrabold text-navy-800">{label}</span>
    </div>
  );
  return (
    <PlayStage id="turns" picture={meadow} title={full ? 'בנינו מגדל ביחד! 💚' : his ? 'עכשיו התור של הדינוזאור' : 'עכשיו התור שלי!'} say={full ? 'אֵיזֶה מִגְדָּל גָּבוֹהַּ!' : his ? 'עַכְשָׁו הַתּוֹר שֶׁל הַדִּינוֹזָאוּר. מְחַכִּים רֶגַע.' : 'עַכְשָׁו הַתּוֹר שֶׁלָּכֶם!'} {...props}
      step={0} total={1} letters={[]} solved={g.solved} last onNext={g.next} onAgain={() => { setBlocks(0); g.again(); }} pose={full ? 'cheer' : his ? 'listen' : 'idle'} data-turn={full ? 'end' : his ? 'dino' : 'child'} stageClass="flex items-end justify-center gap-[6cqw]">
      <div className="flex h-full flex-col justify-center gap-[5cqh]" dir="rtl">
        {ring(his, 'הדינוזאור', <><Guide id={hostOf(profile)} pose={his ? 'listen' : 'idle'} />{his && <svg key={blocks} viewBox="0 0 100 100" className="absolute -inset-1 -rotate-90" aria-hidden><circle cx="50" cy="50" r="47" className="play-ring" style={{ animationDuration: `${blocks ? wait : 6500}ms` }} /></svg>}</>)}
        {ring(!his && !full, 'אני', <span className="flex h-full w-full items-center justify-center text-4xl">🙂</span>)}
      </div>
      <button type="button" onClick={tap} aria-label={his ? 'מחכים לדינוזאור' : 'שמים קובייה'} className="play-tower relative flex h-full flex-col-reverse items-center justify-start">
        {Array.from({ length: blocks }, (_, i) => <span key={`${g.turn}-${i}`} data-block className="play-block play-drop" style={{ background: COLORS[i % COLORS.length] }} />)}
        {!his && !full && <span className="play-block play-ghost glow flex items-center justify-center text-2xl">👆</span>}
        {full && <span className="pop text-5xl leading-none">⭐</span>}
      </button>
    </PlayStage>
  );
}
