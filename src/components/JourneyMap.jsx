import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hero from './Hero.jsx';
import { LANDS } from '../data/characters.js';
import { tapSound, sparkle } from '../utils/sfx.js';

const W = 360;
const GROUND = { literacy: '#bfe6ae', math: '#cfd8f2', motor: '#c3ecec', emotional: '#ffd6e3', social: '#ffe3b0' };
const CRITTERS = { literacy: ['🦋', '🐿️', '🍄', '🦔'], math: ['🦅', '☁️', '🐐', '❄️'], motor: ['🐸', '🦆', '🐟', '🪷'], emotional: ['🐝', '🌷', '🐞', '🌸'], social: ['🎈', '🐈', '🌻', '⚽'] };

function layout(tasks) {
  let y = 20; const stops = []; const lands = [];
  tasks.forEach((t, i) => {
    if (!i || tasks[i - 1].area !== t.area) { lands.push({ area: t.area, y }); y += 178; }
    stops.push({ x: W / 2 + 108 * Math.sin(i * 0.95 + 0.4), y, area: t.area });
    y += 96;
  });
  y += 70;
  stops.push({ x: W / 2, y, school: true });
  return { stops, lands, H: y + 110 };
}
const segment = (a, b) => `M${a.x} ${a.y} C${a.x} ${a.y + (b.y - a.y) * 0.5} ${b.x} ${b.y - (b.y - a.y) * 0.5} ${b.x} ${b.y}`;
// Position on the trail for a fractional stop index (same curve as `segment`).
function pointAt(stops, p) {
  const i = Math.max(0, Math.min(stops.length - 2, Math.floor(p)));
  const t = Math.max(0, Math.min(1, p - i)); const u = 1 - t;
  const a = stops[i]; const b = stops[i + 1];
  const w = 3 * u * t * t + t * t * t;
  const c1 = a.y + (b.y - a.y) * 0.5;
  return { x: a.x * (1 - w) + b.x * w, y: u * u * u * a.y + 3 * u * u * t * c1 + 3 * u * t * t * c1 + t * t * t * b.y };
}

const Tree = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse cx="0" cy="3" rx="17" ry="4" fill="rgba(36,60,30,.15)" /><rect x="-4" y="-16" width="8" height="19" rx="3" fill="#8b5e3c" /><path d="M0 -70 L22 -34 H-22 Z" fill="#4f9d56" /><path d="M0 -52 L26 -12 H-26 Z" fill="#5fb065" /></g>;
const Mountain = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-52 0 L0 -84 L52 0 Z" fill="#8f9fcb" /><path d="M0 -84 L52 0 H12 Z" fill="#7a8abb" /><path d="M-17 -56 L0 -84 L17 -56 L7 -62 L0 -53 L-8 -62 Z" fill="#fff" /></g>;
const Pond = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><ellipse rx="44" ry="20" fill="#69c3dd" /><path d="M-24 -4 q8 -6 16 0 t16 0 M-10 7 q8 -6 16 0 t16 0" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity=".8" /></g>;
const Flower = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0 V-32" stroke="#5fb065" strokeWidth="5" strokeLinecap="round" />{[0, 72, 144, 216, 288].map((d) => <circle key={d} cx={12 * Math.cos((d * Math.PI) / 180)} cy={-42 + 12 * Math.sin((d * Math.PI) / 180)} r="9" fill="#f77fa6" />)}<circle cy="-42" r="7" fill="#ffd35c" /></g>;
const House = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-26" y="-38" width="52" height="38" rx="4" fill="#fff6e6" /><path d="M-34 -36 L0 -66 L34 -36 Z" fill="#e8663f" /><rect x="-7" y="-20" width="14" height="20" rx="3" fill="#8b5e3c" /><rect x="-21" y="-29" width="10" height="10" rx="2" fill="#8fd0ee" /><rect x="11" y="-29" width="10" height="10" rx="2" fill="#8fd0ee" /></g>;
const PROP = { literacy: Tree, math: Mountain, motor: Pond, emotional: Flower, social: House };

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// One winding trail through all five lands. The animal physically walks to a stop, then the stop opens.
// `from` = where it stood last time, `target` = the stop waiting for the child.
export default function JourneyMap({ tasks, isDone, from, target, profile, onArrive, onOpen }) {
  const { stops, lands, H } = useMemo(() => layout(tasks), [tasks]);
  const [pos, setPos] = useState(from ?? target);
  const [walking, setWalking] = useState(false);
  const [left, setLeft] = useState(true);
  const [hop, setHop] = useState(null);
  const posRef = useRef(from ?? target);
  const raf = useRef(0); const heroRef = useRef(null);

  const follow = (behavior) => heroRef.current?.scrollIntoView({ block: 'center', behavior });
  const walkTo = (to, done) => {
    cancelAnimationFrame(raf.current);
    const start = posRef.current; const dist = Math.abs(to - start);
    if (dist < 0.01 || reduced()) { posRef.current = to; setPos(to); setWalking(false); done?.(); requestAnimationFrame(() => follow('auto')); return; }
    const ms = Math.min(3200, 700 + dist * 650); const t0 = performance.now();
    setWalking(true);
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const p = start + (to - start) * (k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2);
      const dx = pointAt(stops, p).x - pointAt(stops, posRef.current).x;
      if (Math.abs(dx) > 0.05) setLeft(dx < 0);
      posRef.current = p; setPos(p); follow('auto');
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else { setWalking(false); done?.(); }
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    follow('auto');
    const t = setTimeout(() => walkTo(target, () => onArrive?.(target)), 500);
    return () => { clearTimeout(t); cancelAnimationFrame(raf.current); };
  }, [target, stops]); // eslint-disable-line react-hooks/exhaustive-deps

  const here = pointAt(stops, pos);
  const pct = (p) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` });
  const last = stops.length - 1;
  return (
    <div className="relative w-full overflow-hidden" dir="ltr" data-testid="journey-map">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden>
        <rect width={W} height={H} fill="#dff1ff" />
        {lands.map((l, i) => <path key={l.area} d={`M0 ${l.y + 14} Q90 ${l.y - 22} 180 ${l.y + 8} T360 ${l.y} V${H} H0 Z`} fill={GROUND[l.area]} stroke={i ? 'rgba(255,255,255,.75)' : 'none'} strokeWidth="5" />)}
        <path d={`M0 ${stops[last].y - 78} Q90 ${stops[last].y - 112} 180 ${stops[last].y - 84} T360 ${stops[last].y - 88} V${H} H0 Z`} fill="#ffd9bd" />
        {stops.slice(0, last).map((s, i) => {
          if (Math.abs(s.x - W / 2) < 45) return null;
          const P = PROP[s.area]; const side = s.x > W / 2 ? -1 : 1;
          return <g key={i}><P x={W / 2 + side * 128} y={s.y + 34} s={0.9} />{i % 2 === 0 && <P x={W / 2 + side * 78} y={s.y + 2} s={0.55} />}</g>;
        })}
        {stops.slice(0, last).map((s, i) => <path key={i} d={segment(s, stops[i + 1])} fill="none" stroke="#c79f66" strokeWidth="38" strokeLinecap="round" />)}
        {stops.slice(0, last).map((s, i) => <path key={i} d={segment(s, stops[i + 1])} fill="none" stroke="#f6dfb3" strokeWidth="30" strokeLinecap="round" />)}
        {stops.slice(0, last).map((s, i) => <path key={i} d={segment(s, stops[i + 1])} fill="none" stroke={isDone(i) ? '#f9733f' : '#fff'} strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />)}
        <House x={W / 2} y={stops[last].y + 72} s={2} />
      </svg>

      {lands.map((l) => (
        <div key={l.area} dir="rtl" className="absolute z-[1] -translate-x-1/2 whitespace-nowrap rounded-2xl border-4 border-[#a8743f] bg-[#fff3d9] px-4 py-1 text-xl font-extrabold text-[#5b3a1c] shadow" style={{ left: '50%', top: `${((l.y + 26) / H) * 100}%` }}>
          {LANDS[l.area].icon} {LANDS[l.area].name}
        </div>
      ))}
      <div dir="rtl" className="absolute z-[1] -translate-x-1/2 whitespace-nowrap rounded-2xl bg-white px-4 py-1 text-lg font-extrabold text-navy-800 shadow" style={{ left: '50%', top: `${((stops[last].y + 78) / H) * 100}%` }}>🎒 כיתה א׳</div>

      {stops.slice(0, last).map((s, i) => {
        if (i % 2 || Math.abs(s.x - W / 2) < 45) return null;
        const list = CRITTERS[s.area]; const x = s.x > W / 2 ? 34 : W - 34;
        return <button key={`c${i}`} type="button" tabIndex={-1} aria-hidden onClick={() => { sparkle(); setHop(i); setTimeout(() => setHop(null), 1200); }} className={`absolute z-[2] -translate-x-1/2 -translate-y-1/2 p-2 text-3xl ${hop === i ? 'wiggle' : ''}`} style={pct({ x, y: s.y + 52 })}>{list[(i / 2) % list.length | 0]}</button>;
      })}

      {tasks.map((t, i) => {
        const done = isDone(i); const next = i === target;
        return (
          <button key={t.id} type="button" aria-label={t.title} disabled={walking}
            onClick={() => { tapSound(); walkTo(i, () => onOpen(i)); }}
            className={`absolute z-[3] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-4 text-2xl shadow ${done ? 'border-sun-500 bg-sun-100' : next ? 'glow border-sky-500 bg-white' : 'border-white bg-[#fffaf0]'}`} style={pct(stops[i])}>
            {done ? '⭐' : t.kind === 'questionnaire' ? '🔒' : t.icon}
          </button>
        );
      })}

      <div ref={heroRef} className="pointer-events-none absolute z-[4]" style={{ ...pct(here), transform: 'translate(-50%, -96%)' }} data-pos={pos.toFixed(2)}>
        <Hero id={profile?.character} accessory={profile?.accessory} size={84} walking={walking} flip={left} />
      </div>
    </div>
  );
}
