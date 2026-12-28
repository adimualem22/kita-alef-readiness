import React from 'react';
import trex from '../assets/dino/trex.webp';
import tricera from '../assets/dino/tricera.webp';
import ptero from '../assets/dino/ptero.webp';
import brachio from '../assets/dino/brachio.webp';
import stego from '../assets/dino/stego.webp';
import ankylo from '../assets/dino/ankylo.webp';
import hadro from '../assets/dino/hadro.webp';
import babies from '../assets/dino/babies.webp';
import egg from '../assets/dino/egg.webp';
import stones from '../assets/dino/stones.webp';
import stations from '../assets/dino/stations.webp';
import props from '../assets/dino/props.webp';
import things from '../assets/dino/things.webp';
import counts from '../assets/dino/counts.webp';
import drums from '../assets/dino/drums.webp';
import words1 from '../assets/dino/words1.webp';
import words2 from '../assets/dino/words2.webp';
import words3 from '../assets/dino/words3.webp';
import { W, strip as plain } from '../data/vocab.js';

// Painted picture strips: equal frames side by side, all facing right.
const STRIPS = { trex: [trex, 8], tricera: [tricera, 8], ptero: [ptero, 8], brachio: [brachio, 8], stego: [stego, 8], ankylo: [ankylo, 8], hadro: [hadro, 8], babies: [babies, 6], egg: [egg, 4], stones: [stones, 6], stations: [stations, 3], props: [props, 2], things: [things, 8], words1: [words1, 12], words2: [words2, 8], words3: [words3, 8], counts: [counts, 8], drums: [drums, 6] };
export const POSE = { walk: 0, jump: 4, idle: 5, listen: 6, cheer: 7 };
// Main characters, each with a picture for every pose. The CSS class plays its steps (the pterodactyl flies).
const MOVES = { trex: 'waddle', tricera: 'stroll', ptero: 'flap', brachio: 'stroll', stego: 'stroll', ankylo: 'stroll', hadro: 'waddle' };
export const DINOS = Object.keys(MOVES);
export const bobOf = (id) => (id === 'ptero' ? 'fly-bob' : 'waddle-bob');
// What the egg lesson has to load before it starts, for this child's dinosaur.
export const paintedSrc = (id) => [STRIPS[id][0], babies, egg];

export default function Painted({ strip, frame = 0, className = '', style }) {
  const [src, n] = STRIPS[strip];
  return <div aria-hidden className={`painted h-full w-full ${className}`} style={{ backgroundImage: `url(${src})`, backgroundSize: `${n * 100}% 100%`, backgroundPositionX: `${(frame / (n - 1)) * 100}%`, ...style }} />;
}

// A main character in one of the poses of POSE.
export function Guide({ id, pose = 'idle' }) {
  return <Painted strip={id} frame={POSE[pose]} className={pose === 'walk' ? MOVES[id] : ''} />;
}

// Painted pictures of words, found by the word itself (without niqqud).
const WORDS = {
  words1: ['balloon', 'window', 'dog', 'tree', 'horse', 'bus', 'flower', 'fish', 'cow', 'boat', 'house', 'olive'],
  words2: ['sun', 'elephant', 'rocket', 'cake', 'camel', 'port', 'apple', 'roof'],
  counts: ['banana', 'star', 'strawberry', 'cookie', 'chick', 'bird'],
  drums: [null, 'helicopter', 'cat', 'car', 'tv', 'chocolate'],
  things: ['door', 'book', 'bed', 'ball', null, 'chair'],
  words3: ['milk', 'carrot', 'rain', 'watch', 'sea', 'bear', 'lion', 'rabbit'],
};
const PICTURES = Object.fromEntries(Object.entries(WORDS).flatMap(([s, keys]) => keys.map((k, i) => k && [plain(W[k].n), [s, i]]).filter(Boolean)));
export const countSrc = [counts, words1, words2, stones, things];
export const wordSrc = [words1, words2, things, egg];
export const drumSrc = [drums, counts, words1];
export function WordPicture({ label, emoji }) {
  const [s, frame] = PICTURES[label] || [];
  return s ? <Painted strip={s} frame={frame} /> : <span aria-hidden className="flex h-full w-full items-center justify-center text-5xl">{emoji}</span>;
}
