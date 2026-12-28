import React, { useEffect } from 'react';
import { NUMBER_SPEECH } from '../../utils/speechMatch.js';
import { tapSound } from '../../utils/sfx.js';
import meadow from '../../assets/dino/meadow.webp';
import Painted from '../Painted.jsx';
import NumberPicks from './NumberPicks.jsx';
import PlayStage from './PlayStage.jsx';
import { useRounds } from './useRounds.js';

// from, how many wagons, the wagon without a number, and the numbers to choose from.
const ROUNDS = [
  { from: 1, n: 3, gap: 3, options: [5, 3] },
  { from: 1, n: 4, gap: 4, options: [4, 6, 7] },
  { from: 1, n: 5, gap: 3, options: [7, 3, 6] },
  { from: 3, n: 5, gap: 6, options: [2, 9, 6] },
  { from: 6, n: 5, gap: 9, options: [9, 5, 3] },
];
const count = (from, to) => NUMBER_SPEECH.slice(from, to + 1).join(', ');

// The number train: one wagon lost its number. Numbers run from left to right, as in class.
export default function TrainGame(props) {
  const g = useRounds({ ...props, total: ROUNDS.length });
  const r = ROUNDS[g.step];
  const wagons = Array.from({ length: r.n }, (_, i) => r.from + i);
  const say = 'לְקָרוֹן אֶחָד חָסֵר מִסְפָּר. אֵיזֶה מִסְפָּר חָסֵר?';
  useEffect(() => { g.speakAuto(g.step ? 'אֵיזֶה מִסְפָּר חָסֵר?' : `הִגִּיעָה רַכֶּבֶת הַמִּסְפָּרִים! ${say}`); }, [g.step, g.turn]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (n) => {
    if (n === r.gap) g.solve(`נָכוֹן, ${NUMBER_SPEECH[n]}! ${count(r.from, r.from + r.n - 1)}. הָרַכֶּבֶת נוֹסַעַת!`);
    else { tapSound(); g.miss(r.gap === r.from + r.n - 1 || g.misses ? `נִסְפֹּר יַחַד: ${count(r.from, r.gap)}.` : `נִסְפֹּר יַחַד: ${count(r.from, r.gap - 1)}, וּמָה עַכְשָׁו?`); }
  };
  return (
    <PlayStage id="train" picture={meadow} title="איזה מספר חסר ברכבת?" say={say} {...props} step={g.step} total={ROUNDS.length} solved={g.solved} last={g.last} onNext={g.next} onAgain={g.again} stageClass="flex flex-col justify-evenly">
      <div className={`play-train flex items-end justify-center ${g.solved ? 'play-chug' : ''}`} dir="ltr" key={`${g.turn}-${g.step}`} style={{ '--w': `calc((100cqw - 4px) / ${r.n + 1.25})` }}>
        <div className="play-loco relative" aria-hidden>
          <span className="play-steam" /><span className="play-steam" style={{ animationDelay: '0.8s' }} />
          <i className="play-chimney" /><i className="play-boiler" /><i className="play-cab" /><i className="play-wheel" style={{ left: '8%' }} /><i className="play-wheel" style={{ left: '40%' }} /><i className="play-wheel" style={{ left: '70%' }} />
        </div>
        {wagons.map((n, i) => {
          const empty = n === r.gap && !g.solved;
          return (
            <div key={n} className="play-wagon relative" data-wagon={empty ? 'empty' : n}>
              <div className="play-rider absolute"><Painted strip="babies" frame={(i + g.step) % 6} /></div>
              <div className={`play-box absolute flex items-center justify-center font-extrabold ${empty ? 'play-gap' : ''} ${n === r.gap && g.solved ? 'pop' : ''}`} style={{ background: empty ? undefined : ['#ef8354', '#5aa9e6', '#7bc96f', '#f4c542', '#b07fd8'][i % 5] }}>{empty ? '?' : n}</div>
              <i className="play-wheel" style={{ left: '12%' }} /><i className="play-wheel" style={{ left: '60%' }} />
            </div>
          );
        })}
      </div>
      <NumberPicks options={r.options} answer={r.gap} help={g.help} solved={g.solved} onPick={pick} />
    </PlayStage>
  );
}
