import React, { useEffect, useRef, useState } from 'react';
import { useOwnTouches } from '../../hooks/useOwnTouches.js';
import { tapSound } from '../../utils/sfx.js';
import cave from '../../assets/dino/cave.webp';
import Painted from '../Painted.jsx';
import PlayStage from './PlayStage.jsx';
import { HELP, useRounds } from './useRounds.js';

const T = {
  ball: ['things', 3, 'הַכַּדּוּר', 'כדור'], teddy: ['things', 4, 'הַדֻּבִּי', 'דובי'], book: ['things', 1, 'הַסֵּפֶר', 'ספר'], car: ['drums', 3, 'הַמְּכוֹנִית', 'מכונית'],
  banana: ['counts', 0, 'הַבָּנָנָה', 'בננה'], berry: ['counts', 2, 'הַתּוּת', 'תות'], apple: ['words2', 6, 'הַתַּפּוּחַ', 'תפוח'],
};
const P = {
  basket: { pic: ['things', 6], n: 'לַסַּל', label: 'סל' }, bowl: { pic: ['counts', 7], n: 'לַקְּעָרָה', label: 'קערה' },
  bed: { pic: ['things', 2], n: 'לַמִּטָּה', label: 'מיטה' }, chair: { pic: ['things', 5], n: 'לַכִּסֵּא', label: 'כיסא' },
};
const ROUNDS = [
  { title: 'שמים את הצעצועים בסל', say: 'הַמְּעָרָה מְבֻלְגֶּנֶת! גּוֹרְרִים אֶת הַצַּעֲצוּעִים לַסַּל.', places: ['basket'], items: { ball: 'basket', teddy: 'basket', car: 'basket' } },
  { title: 'צעצועים בסל, אוכל בקערה', say: 'צַעֲצוּעִים שָׂמִים בַּסַּל, וְאֹכֶל שָׂמִים בַּקְּעָרָה.', places: ['basket', 'bowl'], items: { banana: 'bowl', ball: 'basket', berry: 'bowl', car: 'basket' } },
  { title: 'כל דבר במקום שלו', say: 'הַדֻּבִּי הוֹלֵךְ לַמִּטָּה, הַסֵּפֶר לַכִּסֵּא, וְהַכַּדּוּר לַסַּל.', places: ['basket', 'chair', 'bed'], items: { teddy: 'bed', ball: 'basket', book: 'chair' } },
];

// Tidying the cave: things are dragged to their place. A thing left anywhere else slides back, and after two tries it
// goes to its place by itself.
export default function TidyGame(props) {
  const g = useRounds({ ...props, total: ROUNDS.length });
  const r = ROUNDS[g.step];
  const [home, setHome] = useState([]); // tidied things
  const [drag, setDrag] = useState(null); // { id, dx, dy }
  const from = useRef(null); const tries = useRef({}); const field = useRef(null); const places = useRef({});
  useOwnTouches(field);
  useEffect(() => { setHome([]); setDrag(null); tries.current = {}; g.speakAuto(r.say); }, [g.step, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const ids = Object.keys(r.items);
  const put = (id) => {
    const now = [...home, id]; setHome(now); tapSound();
    const line = `${T[id][2]} ${P[r.items[id]].n}.`;
    if (now.length === ids.length) g.solve(`${line} אֵיזֶה סֵדֶר יָפֶה!`); else g.speak(line);
  };
  const down = (e, id) => {
    if (g.solved || from.current) return;
    e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    from.current = { id, x: e.clientX, y: e.clientY, pid: e.pointerId, box: e.currentTarget.getBoundingClientRect() }; setDrag({ id, dx: 0, dy: 0 });
  };
  const move = (e) => { const f = from.current; if (f?.pid === e.pointerId) setDrag({ id: f.id, dx: e.clientX - f.x, dy: e.clientY - f.y }); };
  const up = (e) => {
    const f = from.current; if (f?.pid !== e.pointerId) return;
    from.current = null; setDrag(null);
    const dx = e.clientX - f.x; const dy = e.clientY - f.y;
    if (e.type === 'pointercancel') return;
    if (Math.hypot(dx, dy) < 12) { g.speak(`${T[f.id][2]}. גּוֹרְרִים ${P[r.items[f.id]].n}.`); return; }
    const x = f.box.left + f.box.width / 2 + dx; const y = f.box.top + f.box.height / 2 + dy;
    // The place nearest to the thing, when it is close enough.
    const near = r.places.map((p) => { const b = places.current[p].getBoundingClientRect(); return [Math.max(Math.abs(x - b.left - b.width / 2) - b.width / 2, Math.abs(y - b.top - b.height / 2) - b.height / 2), p]; }).sort((a, b) => a[0] - b[0])[0];
    if (near[0] > 45) return;
    if (near[1] === r.items[f.id]) { put(f.id); return; }
    tries.current[f.id] = (tries.current[f.id] || 0) + 1;
    if (tries.current[f.id] >= HELP) put(f.id); else g.miss(`${T[f.id][2]} הוֹלֵךְ ${P[r.items[f.id]].n}.`.replace('הַמְּכוֹנִית הוֹלֵךְ', 'הַמְּכוֹנִית הוֹלֶכֶת').replace('הַבָּנָנָה הוֹלֵךְ', 'הַבָּנָנָה הוֹלֶכֶת'));
  };
  return (
    <PlayStage id="tidy" picture={cave} title={g.solved ? 'איזה סדר יפה! ✨' : r.title} say={r.say} {...props} step={g.step} total={ROUNDS.length} solved={g.solved} last={g.last} onNext={g.next} onAgain={g.again} stageRef={field} stageProps={{ style: { touchAction: 'none' } }} stageClass="flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-center gap-x-[5cqw]">
        {ids.map((id) => (
          <div key={`${g.turn}-${g.step}-${id}`} className="play-thing relative">
            {!home.includes(id) && <div role="img" aria-label={T[id][3]} data-thing={id} data-to={r.items[id]} onPointerDown={(e) => down(e, id)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
              className={`h-full w-full cursor-grab ${drag?.id === id ? 'relative z-20 drop-shadow-xl' : 'transition-transform duration-500'}`} style={{ touchAction: 'none', transform: drag?.id === id ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.1)` : 'none' }}><Painted strip={T[id][0]} frame={T[id][1]} /></div>}
          </div>
        ))}
      </div>
      <div className="flex items-end justify-center gap-[4cqw]">
        {r.places.map((p) => (
          <div key={p} ref={(el) => { places.current[p] = el; }} data-place={p} aria-label={P[p].label} role="img" className={`play-place relative ${drag ? 'play-open' : ''}`} style={{ '--k': r.places.length }}>
            <Painted strip={P[p].pic[0]} frame={P[p].pic[1]} />
            <div className={`absolute flex justify-center ${{ basket: 'inset-x-[14%] top-[6%]', bowl: 'inset-x-[14%] top-[14%]', bed: 'inset-x-[22%] top-[12%]', chair: 'inset-x-[24%] top-[26%]' }[p]}`} aria-hidden>
              {home.filter((id) => r.items[id] === p).map((id) => <span key={id} className={`play-put pop ${p === 'bed' || p === 'chair' ? 'play-put-one' : ''}`}><Painted strip={T[id][0]} frame={T[id][1]} /></span>)}
            </div>
            {(p === 'basket' || p === 'bowl') && <div className={`absolute inset-0 ${p === 'bowl' ? 'bowl-front' : 'basket-front'}`}><Painted strip={P[p].pic[0]} frame={P[p].pic[1]} /></div>}
          </div>
        ))}
      </div>
    </PlayStage>
  );
}
