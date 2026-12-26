import React from 'react';
import trex from '../assets/dino/trex.webp';
import dinos from '../assets/dino/dinos.webp';
import babies from '../assets/dino/babies.webp';
import egg from '../assets/dino/egg.webp';
import stones from '../assets/dino/stones.webp';
import stations from '../assets/dino/stations.webp';
import props from '../assets/dino/props.webp';

// Painted picture strips: equal frames side by side, all facing right.
const STRIPS = { trex: [trex, 8], dinos: [dinos, 6], babies: [babies, 6], egg: [egg, 4], stones: [stones, 6], stations: [stations, 3], props: [props, 2] };
export const POSE = { walk: 0, jump: 4, idle: 5, listen: 6, cheer: 7 };
// Main characters. The first has a picture for every pose; the others have one picture each, moved by CSS.
const STILL = ['tricera', 'brachio', 'stego', 'ptero', 'ankylo', 'hadro'];
export const DINOS = ['trex', ...STILL];
export const PAINTED_SRC = [trex, dinos, babies, egg];

export default function Painted({ strip, frame = 0, className = '', style }) {
  const [src, n] = STRIPS[strip];
  return <div aria-hidden className={`painted h-full w-full ${className}`} style={{ backgroundImage: `url(${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPositionX: `${(frame / (n - 1)) * 100}%`, ...style }} />;
}

// A main character in one of the poses of POSE.
export function Guide({ id, pose = 'idle' }) {
  const still = STILL.indexOf(id);
  if (still < 0) return <Painted strip="trex" frame={POSE[pose]} className={pose === 'walk' ? 'waddle' : ''} />;
  return <Painted strip="dinos" frame={still} className={pose === 'listen' ? 'dino-listen' : ''} />;
}
