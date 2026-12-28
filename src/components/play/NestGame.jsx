import React, { useEffect, useState } from 'react';
import { NUMBER_SPEECH } from '../../utils/speechMatch.js';
import { tapSound } from '../../utils/sfx.js';
import Painted from '../Painted.jsx';
import NumberPicks from './NumberPicks.jsx';
import PlayStage from './PlayStage.jsx';
import { useRounds } from './useRounds.js';

// "put" rounds fill the nest, "ask" rounds count what lies in it.
const ROUNDS = [
  { put: 2 }, { ask: 3, options: [3, 5] }, { put: 4 }, { ask: 5, options: [2, 5, 4] }, { put: 5 },
];
const EGGS = ['', 'בֵּיצָה אַחַת', 'שְׁתֵּי בֵּיצִים', 'שָׁלוֹשׁ בֵּיצִים', 'אַרְבַּע בֵּיצִים', 'חָמֵשׁ בֵּיצִים'];
const TEXT = ['', 'ביצה אחת', '2 ביצים', '3 ביצים', '4 ביצים', '5 ביצים'];
// Places in the nest, in shares of the picture's height: the front row first.
const PLACES = [[-0.036, 0.212], [0.036, 0.212], [0, 0.24], [-0.068, 0.236], [0.068, 0.236]];
const count = (n) => NUMBER_SPEECH.slice(1, n + 1).join(', ');

export default function NestGame(props) {
  const g = useRounds({ ...props, total: ROUNDS.length });
  const r = ROUNDS[g.step];
  const [laid, setLaid] = useState([]); // which eggs from the grass are already in the nest
  const [lit, setLit] = useState(0); // counting aloud together
  const goal = r.put || r.ask;
  const inNest = r.put ? laid.length : r.ask;
  const say = r.put ? `בּוֹאוּ נָשִׂים בַּקֵּן ${EGGS[r.put]}. נוֹגְעִים בְּבֵיצָה, וְהִיא עוֹבֶרֶת לַקֵּן.` : 'כַּמָּה בֵּיצִים יֵשׁ בַּקֵּן?';
  useEffect(() => { setLaid([]); setLit(0); g.speakAuto(say); }, [g.step, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const lay = (i) => {
    if (g.solved || laid.includes(i) || laid.length >= goal) return;
    tapSound();
    const now = [...laid, i]; setLaid(now);
    if (now.length === goal) { g.speak(NUMBER_SPEECH[goal]); g.later(() => g.solve(`יֵשׁ בַּקֵּן ${EGGS[goal]}!`), 900); } else g.speak(NUMBER_SPEECH[now.length]);
  };
  const pick = (n) => {
    g.clear(); setLit(0);
    if (n === r.ask) { g.solve(`נָכוֹן! ${EGGS[r.ask]}!`); return; }
    g.miss(`נִסְפֹּר יַחַד: ${count(r.ask)}.`);
    for (let i = 1; i <= r.ask; i += 1) g.later(() => setLit(i), 900 + i * 650);
    g.later(() => setLit(0), 2600 + r.ask * 650);
  };
  const scene = PLACES.slice(0, inNest).map(([x, y], i) => (
    <div key={`${g.turn}-${g.step}-${i}`} aria-hidden data-egg className={`play-egg absolute ${i < 2 ? 'z-[4]' : 'z-[3]'} ${r.put ? 'pop' : ''}`} style={{ left: `calc(50% + var(--s) * ${x - 0.036})`, bottom: `calc(var(--s) * ${y - 0.02})` }}>
      <div className={`h-full w-full transition-transform ${lit > i ? 'egg-glow' : ''}`}><Painted strip="egg" frame={0} /></div>
    </div>
  ));
  return (
    <PlayStage id="nest" rim title={r.put ? <>שמים בקן {TEXT[r.put]}</> : 'כמה ביצים יש בקן?'} say={say} {...props} className="play-nest" scene={scene} step={g.step} total={ROUNDS.length} solved={g.solved} last={g.last} onNext={g.next} onAgain={g.again} stageClass="flex flex-col items-center justify-center">
      {r.put ? (
        <div className={`flex flex-wrap items-center justify-center gap-x-[2cqw] rounded-3xl bg-black/20 px-3 py-2 transition-opacity ${g.solved ? 'opacity-0' : ''}`}>
          {Array.from({ length: goal + 2 }, (_, i) => (
            <button key={`${g.step}-${i}`} type="button" aria-label="ביצה" disabled={laid.includes(i) || laid.length >= goal} onClick={() => lay(i)} className={`tap play-loose transition active:scale-95 ${laid.includes(i) ? 'scale-0' : laid.length >= goal ? 'opacity-40' : ''}`}><Painted strip="egg" frame={0} /></button>
          ))}
        </div>
      ) : <NumberPicks options={r.options} answer={r.ask} help={g.help} solved={g.solved} onPick={pick} />}
    </PlayStage>
  );
}
