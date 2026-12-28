import React, { useEffect, useMemo, useRef, useState } from 'react';
import { tapSound } from '../../utils/sfx.js';
import { getPrefs } from '../../utils/prefs.js';
import boat from '../../assets/dino/boat.webp';
import river from '../../assets/dino/river.webp';
import { WordPicture } from '../Painted.jsx';
import PlayStage from './PlayStage.jsx';
import { outside, useDrag } from './useDrag.js';
import { HELP, useRounds } from './useRounds.js';

const pause = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const shuffled = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// The boat of sounds: somebody already sits in the boat, and only a word that starts (or, with `end`, that ends) with
// the same sound sails with him. A picture that does not fit floats back, and after two tries the right one boards by
// itself. onItem({ auto, attempts }, index) for every question.
export default function BoatGame({ items, end = false, onItem, ...props }) {
  const g = useRounds({ ...props, total: items.length });
  const item = items[g.step];
  const cards = useMemo(() => shuffled(item.options), [item, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const right = item.options.find((o) => o.correct);
  const [talking, setTalking] = useState(-1);
  const place = useRef(null); const talk = useRef(0); const tries = useRef(0);
  const together = `${item.target.speechText}, ${right.speechText}. שְׁתֵּי הַמִּלִּים ${end ? 'נִגְמָרוֹת' : 'מַתְחִילוֹת'} בְּאוֹתוֹ צְלִיל!`;
  const lines = `${item.speechText} ${cards.map((o) => o.speechText).join(', ')}`;

  // The question, and then the word of every picture. A newer talk, a touch or leaving stops it.
  const ask = async (before = '') => {
    const my = (talk.current += 1); const mine = () => my === talk.current;
    setTalking(-1);
    if (g.fallback) { g.speak(`${before} ${lines}`.trim()); return; }
    await Promise.race([g.speak(`${before} ${item.speechText}`.trim()), pause(9000)]);
    for (let k = 0; k < cards.length; k += 1) {
      if (!mine()) return;
      setTalking(k);
      await Promise.all([Promise.race([g.speak(cards[k].speechText), pause(4000)]), pause(700)]); // eslint-disable-line no-await-in-loop
    }
    if (mine()) setTalking(-1);
  };
  const hush = () => { talk.current += 1; setTalking(-1); };
  useEffect(() => { tries.current = 0; d.reset(); if (getPrefs().autoRead) ask(g.step ? '' : 'גּוֹרְרִים לַסִּירָה.'); return hush; }, [g.step, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps

  const board = (found) => {
    hush();
    onItem?.({ auto: !found ? 0 : tries.current ? 0.5 : 1, attempts: tries.current + (found ? 1 : 0) }, g.step);
    g.solve(together);
  };
  const d = useDrag({
    locked: g.solved,
    onTap: (k) => { hush(); tapSound(); g.speak(cards[k].speechText); },
    onDrop: (k, x, y) => {
      if (outside(place.current.getBoundingClientRect(), x, y) > 40) return;
      if (cards[k].correct) { board(true); return; }
      tries.current += 1; hush();
      if (tries.current >= HELP) { board(false); return; }
      g.miss(`${cards[k].speechText}. ${end ? 'נַקְשִׁיב לַסּוֹף' : 'נַקְשִׁיב לַהַתְחָלָה'} שֶׁל הַמִּלָּה: ${item.target.speechText}. מִי עוֹד ${end ? 'נִגְמָר' : 'מַתְחִיל'} כָּכָה?`);
    },
  });

  return (
    <PlayStage id={end ? 'boatEnd' : 'boat'} picture={river} title={g.solved ? <>{item.target.label} – {right.label} 💚</> : item.prompt} say={g.solved ? together : lines} {...props} className="play-river"
      step={g.step} total={items.length} solved={g.solved} last={g.last} onNext={g.next} onAgain={onItem ? undefined : g.again} stageRef={d.field} stageProps={{ style: { touchAction: 'none' } }} stageClass="flex flex-col items-center justify-between">
      <div dir="rtl" className="flex justify-center gap-[3cqw]">
        {cards.map((o, k) => {
          const held = d.drag?.id === k; const b = d.bind(k);
          return (
            <div key={`${g.turn}-${item.prompt}-${o.label}`} role="img" aria-label={o.label} data-thing={o.label} data-right={!!o.correct} {...b}
              className={`boat-card pop flex cursor-grab flex-col items-center rounded-3xl bg-white/95 shadow-lg ${held ? 'relative z-20' : 'transition-transform duration-500'} ${g.solved ? 'invisible' : ''} ${talking === k ? 'glow' : ''}`} style={{ ...b.style, animation: held ? 'none' : undefined }}>
              <div className="min-h-0 w-full flex-1"><WordPicture label={o.label} emoji={o.emoji} /></div>
              <span className="font-extrabold leading-tight text-navy-800">{o.label}</span>
            </div>
          );
        })}
      </div>
      <div key={`${g.turn}-${g.step}`} className="boat-in">
        <div ref={place} data-testid="boat" className={`boat relative ${g.solved ? 'boat-sail' : 'boat-bob'}`} style={d.drag ? { filter: 'drop-shadow(0 0 10px #ffe28a)' } : undefined}>
          <img src={boat} alt="" draggable="false" className="h-full w-full" />
          <div className="boat-seat absolute" style={{ left: '15%', bottom: '47%' }} aria-hidden><WordPicture label={item.target.label} emoji={item.target.emoji} /></div>
          {g.solved && <div className="boat-seat pop absolute" style={{ left: '50%', bottom: '56%' }} aria-hidden data-boarded={right.label}><WordPicture label={right.label} emoji={right.emoji} /></div>}
          <img src={boat} alt="" draggable="false" className="boat-front absolute inset-0 h-full w-full" />
        </div>
      </div>
    </PlayStage>
  );
}
