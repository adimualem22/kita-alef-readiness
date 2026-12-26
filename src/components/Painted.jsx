import React from 'react';
import trex from '../assets/dino/trex.webp';
import lion from '../assets/dino/lion.webp';
import babies from '../assets/dino/babies.webp';
import egg from '../assets/dino/egg.webp';
import stones from '../assets/dino/stones.webp';
import stations from '../assets/dino/stations.webp';
import props from '../assets/dino/props.webp';

// Painted picture strips: equal frames side by side, all facing right.
const STRIPS = { trex: [trex, 8], lion: [lion, 8], babies: [babies, 6], egg: [egg, 4], stones: [stones, 6], stations: [stations, 3], props: [props, 2] };
export const POSE = { walk: 0, jump: 4, idle: 5, listen: 6, cheer: 7 };
export const isPainted = (id) => id === 'trex' || id === 'lion';
export const PAINTED_SRC = [trex, babies, egg];

export default function Painted({ strip, frame = 0, className = '', style }) {
  const [src, n] = STRIPS[strip];
  return <div aria-hidden className={`painted h-full w-full ${className}`} style={{ backgroundImage: `url(${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPositionX: `${(frame / (n - 1)) * 100}%`, ...style }} />;
}
