import React from 'react';
import { REWARDS } from '../data/characters.js';
import { bobOf, DINOS, Guide } from './Painted.jsx';

// Where the head is in each picture, in %: top of the head, eyes, neck. `size` fits the prizes to the head.
const HEAD = {
  trex: { walk: [[57, 6], [57, 20], [57, 50]], idle: [[55, 6], [57, 19], [55, 52]], listen: [[58, 4], [56, 23], [58, 52]], cheer: [[55, 3], [51, 17], [56, 49]], size: 1 },
  tricera: { walk: [[74, 31], [75, 49], [68, 70]], idle: [[73, 32], [75, 48], [68, 69]], listen: [[56, 35], [63, 47], [61, 66]], cheer: [[58, 18], [61, 32], [56, 55]], size: 0.8 },
  brachio: { still: [[72, 2], [73, 18], [71, 42]], size: 0.78 },
  stego: { still: [[74, 26], [76, 44], [71, 68]], size: 0.94 },
  ptero: { walk: [[73, 31], [77, 42], [65, 55]], idle: [[61, 28], [61, 38], [56, 54]], listen: [[54, 28], [55, 40], [56, 55]], cheer: [[56, 27], [57, 36], [54, 55]], size: 0.62 },
  ankylo: { still: [[68, 23], [72, 43], [66, 68]], size: 0.99 },
  hadro: { still: [[56, 11], [58, 27], [58, 49]], size: 0.85 },
};
// Prizes on the dinosaurs: [place on the head, how much higher or lower, size].
const WEAR = { cap: [0, 1, 0.3], tophat: [0, -4, 0.34], crown: [0, -3, 0.28], headset: [1, 2, 0.44], shades: [1, 2, 0.32], bow: [2, 4, 0.18], scarf: [2, 4, 0.26] };

// The child's dinosaur, with the prize it wears.
export default function Hero({ id, accessory, size = 72, mood = 'idle', walking = false, flip = false }) {
  const who = DINOS.includes(id) ? id : 'trex';
  const acc = REWARDS.find((r) => r.id === accessory && r.kind === 'acc');
  const pose = walking ? 'walk' : mood === 'cheer' ? 'cheer' : mood === 'try' ? 'listen' : 'idle';
  const head = HEAD[who]; const wear = acc && WEAR[acc.id];
  const at = wear && (head[pose] || head.still)[wear[0]];
  return (
    <div aria-hidden data-hero={who} className={`hero relative ${walking ? bobOf(who) : `animal-${mood}`}`} style={{ width: size * 1.2, height: size * 1.2 }}>
      <div className="h-full w-full" style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
        <Guide id={who} pose={pose} />
        {wear && <span className="absolute -translate-x-1/2 -translate-y-1/2 leading-none" style={{ left: `${at[0]}%`, top: `${at[1] + wear[1]}%`, fontSize: size * 1.2 * wear[2] * head.size }}>{acc.emoji}</span>}
      </div>
    </div>
  );
}
