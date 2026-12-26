import React from 'react';
import trex from '../assets/dino/trex.webp';
import tricera from '../assets/dino/tricera.webp';
import ptero from '../assets/dino/ptero.webp';
import dinos from '../assets/dino/dinos.webp';
import babies from '../assets/dino/babies.webp';
import egg from '../assets/dino/egg.webp';
import stones from '../assets/dino/stones.webp';
import stations from '../assets/dino/stations.webp';
import props from '../assets/dino/props.webp';

// Painted picture strips: equal frames side by side, all facing right.
const STRIPS = { trex: [trex, 8], tricera: [tricera, 8], ptero: [ptero, 8], dinos: [dinos, 4], babies: [babies, 6], egg: [egg, 4], stones: [stones, 6], stations: [stations, 3], props: [props, 2] };
export const POSE = { walk: 0, jump: 4, idle: 5, listen: 6, cheer: 7 };
// Main characters. Those in MOVES have a picture for every pose, and a CSS class that plays their steps
// (the pterodactyl flies); the others have one picture each, moved by CSS.
const MOVES = { trex: 'waddle', tricera: 'stroll', ptero: 'flap' };
const STILL = ['brachio', 'stego', 'ankylo', 'hadro'];
export const DINOS = [...Object.keys(MOVES), ...STILL];
export const bobOf = (id) => (id === 'ptero' ? 'fly-bob' : 'waddle-bob');
// What the egg lesson has to load before it starts, for this child's dinosaur.
export const paintedSrc = (id) => [MOVES[id] ? STRIPS[id][0] : dinos, babies, egg];

export default function Painted({ strip, frame = 0, className = '', style }) {
  const [src, n] = STRIPS[strip];
  return <div aria-hidden className={`painted h-full w-full ${className}`} style={{ backgroundImage: `url(${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPositionX: `${(frame / (n - 1)) * 100}%`, ...style }} />;
}

// A main character in one of the poses of POSE.
export function Guide({ id, pose = 'idle' }) {
  if (MOVES[id]) return <Painted strip={id} frame={POSE[pose]} className={pose === 'walk' ? MOVES[id] : ''} />;
  return <Painted strip="dinos" frame={STILL.indexOf(id)} className={pose === 'listen' ? 'dino-listen' : ''} />;
}
