import React, { useEffect, useMemo, useRef, useState } from 'react';
import Hero from './Hero.jsx';
import Painted from './Painted.jsx';
import meadow from '../assets/dino/meadow.webp';
import gate from '../assets/dino/gate.webp';
import { LANDS } from '../data/characters.js';
import { tapSound, sparkle } from '../utils/sfx.js';

const W = 360;
const TILE = W * (1470 / 900); // height of one meadow picture
// Every land lies in its own light.
const LIGHT = { literacy: 'rgba(120,200,90,0)', math: 'rgba(70,110,235,.19)', motor: 'rgba(0,170,190,.26)', emotional: 'rgba(255,80,150,.24)', social: 'rgba(255,165,0,.28)' };
const PROP = { literacy: [1, 104], math: [0, 128], motor: [1, 92], emotional: [1, 92], social: [0, 104] };
const GATE = [232, 206]; // the sign hangs in the middle of the gate

function layout(tasks) {
  let y = 14; const stops = []; const lands = [];
  tasks.forEach((t, i) => {
    if (!i || tasks[i - 1].area !== t.area) { lands.push({ area: t.area, y }); y += 262; }
    stops.push({ x: W / 2 + 108 * Math.sin(i * 0.95 + 0.4), y, area: t.area });
    y += 96;
  });
  y += 190;
  stops.push({ x: W / 2, y, school: true });
  return { stops, lands, H: y + 190 };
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

// Point on the trail at a given height (the trail only ever goes down).
function xAt(stops, y) {
  if (y <= stops[0].y) return stops[0].x;
  let lo = 0; let hi = stops.length - 1;
  for (let i = 0; i < 24; i += 1) { const mid = (lo + hi) / 2; if (pointAt(stops, mid).y < y) lo = mid; else hi = mid; }
  return pointAt(stops, lo).x;
}
// A stepping stone every 21 units along the trail, but not under the stations.
function trailStones(stops) {
  const out = []; let last = stops[0];
  for (let p = 0; p <= stops.length - 1; p += 0.02) {
    const q = pointAt(stops, p);
    if (Math.hypot(q.x - last.x, q.y - last.y) >= 21) { last = q; if (Math.min(...stops.map((s) => Math.hypot(s.x - q.x, (s.y - q.y) * 1.5))) > 40) out.push({ ...q, p }); }
  }
  return out;
}

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// One winding trail through all five lands. The animal physically walks to a stop, then the stop opens.
// `from` = where it stood last time, `target` = the stop waiting for the child.
export default function JourneyMap({ tasks, isDone, from, target, profile, onArrive, onOpen }) {
  const { stops, lands, H } = useMemo(() => layout(tasks), [tasks]);
  const trail = useMemo(() => trailStones(stops), [stops]);
  const [pos, setPos] = useState(from ?? target);
  const [walking, setWalking] = useState(false);
  const [left, setLeft] = useState(true);
  const [hop, setHop] = useState(null);
  const posRef = useRef(from ?? target);
  const raf = useRef(0); const auto = useRef(0); const heroRef = useRef(null);

  const follow = (behavior) => heroRef.current?.scrollIntoView({ block: 'center', behavior });
  const walkTo = (to, done) => {
    cancelAnimationFrame(raf.current);
    clearTimeout(auto.current); // a tap right after the map opens wins over the walk to the next stop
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
    auto.current = setTimeout(() => walkTo(target, () => onArrive?.(target)), 500);
    return () => { clearTimeout(auto.current); cancelAnimationFrame(raf.current); };
  }, [target, stops]); // eslint-disable-line react-hooks/exhaustive-deps

  const here = pointAt(stops, pos);
  const pct = (p) => ({ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` });
  const last = stops.length - 1;
  // Everything is placed in units of the drawing (360 wide), so the map scales as one picture.
  const box = (x, y, w, h) => ({ left: `${((x - w / 2) / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` });
  const gates = [...lands.map((l) => ({ key: l.area, y: l.y, icon: LANDS[l.area].icon, name: LANDS[l.area].name })), { key: 'school', y: stops[last].y - GATE[1] + 24, icon: '🎒', name: 'כיתה א׳' }]
    .map((g) => ({ ...g, x: Math.max(128, Math.min(W - 128, xAt(stops, g.y + GATE[1]))) }));
  return (
    <div className="journey relative w-full overflow-hidden" dir="ltr" data-testid="journey-map" style={{ aspectRatio: `${W} / ${H}` }}>
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: `url(${meadow})`, backgroundSize: `100% ${(TILE / H) * 100}%`, backgroundRepeat: 'repeat-y' }} />
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="lands" x1="0" y1="0" x2="0" y2="1">
            {lands.flatMap((l, i) => {
              const end = i + 1 < lands.length ? lands[i + 1].y : H;
              return [l.y + 90, end - 30].map((y, k) => <stop key={`${l.area}${k}`} offset={y / H} stopColor={LIGHT[l.area].replace(/,[^,]*\)$/, ')').replace('rgba', 'rgb')} stopOpacity={LIGHT[l.area].match(/,([^,]*)\)$/)[1]} />);
            })}
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#lands)" />
        {[['#8a6a3a', 42, 0.28], ['#d9b777', 32, 0.55], ['#ecd29a', 22, 0.6]].map(([c, w, o]) => <path key={w} d={stops.slice(0, last).map((s, i) => segment(s, stops[i + 1])).join('')} fill="none" stroke={c} strokeOpacity={o} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />)}
      </svg>
      {trail.map((q, i) => <div key={i} aria-hidden className="absolute" style={box(q.x + (i % 2 ? 4 : -4), q.y - 7, 21, 15.7)}><Painted strip="stones" frame={(i * 5) % 6} /></div>)}

      {stops.slice(0, last).map((s, i) => {
        if (Math.abs(s.x - W / 2) < 45) return null;
        const side = s.x > W / 2 ? -1 : 1; const [frame, w] = PROP[s.area];
        // On the free side of the trail: a volcano or a nest, and in between a baby dinosaur that hops when it is tapped.
        if (i % 2) return <div key={`p${i}`} aria-hidden className="absolute" style={box(W / 2 + side * 112, s.y - w * 0.5, w, w * (300 / 320))}><Painted strip="props" frame={frame} /></div>;
        return (
          <button key={`c${i}`} type="button" tabIndex={-1} aria-hidden onClick={() => { sparkle(); setHop(i); setTimeout(() => setHop(null), 1800); }} className="absolute z-[2]" style={box(W / 2 + side * 118, s.y - 26, 64, 64)}>
            <div className={`h-full w-full ${hop === i ? 'baby-hop' : 'breathe'}`} style={{ animationDelay: hop === i ? '0s' : `${i * -0.37}s` }}><Painted strip="babies" frame={(i / 2) % 6 | 0} style={{ transform: side > 0 ? 'scaleX(-1)' : undefined }} /></div>
          </button>
        );
      })}

      {gates.map((g) => (
        <div key={g.key} dir="rtl" className="absolute z-[2]" style={box(g.x, g.y, ...GATE)}>
          <img src={gate} alt="" draggable="false" className="h-full w-full max-w-none" />
          <div className="journey-sign absolute flex flex-col items-center justify-center whitespace-nowrap text-center font-extrabold leading-[1.05] text-[#4a2c17]">{g.name}</div>
        </div>
      ))}
      {[0, 1, 2, 3, 4, 5].map((k) => <div key={`w${k}`} aria-hidden className="absolute" style={box(60 + k * 48, stops[last].y + (k % 2 ? 62 : 84), 66, 66)}><div className="baby-hop h-full w-full" style={{ animationDelay: `${k * -0.17}s`, animationDuration: '1.1s' }}><Painted strip="babies" frame={k} /></div></div>)}

      {tasks.map((t, i) => {
        const done = isDone(i); const next = i === target;
        return (
          <button key={t.id} type="button" aria-label={t.title} disabled={walking} onClick={() => { tapSound(); walkTo(i, () => onOpen(i)); }}
            className="absolute z-[3]" style={box(stops[i].x, stops[i].y - 36, 98, 74.7)}>
            <Painted strip="stations" frame={next ? 1 : done ? 2 : 0} />
            <span className="journey-icon absolute inset-x-0 flex items-center justify-center font-extrabold text-[#4a2c17]">{done ? '⭐' : t.kind === 'questionnaire' ? '🔒' : t.icon}</span>
          </button>
        );
      })}

      <div ref={heroRef} className="pointer-events-none absolute z-[4]" style={{ ...pct(here), transform: 'translate(-50%, -106%)' }} data-pos={pos.toFixed(2)}>
        <Hero id={profile?.character} accessory={profile?.accessory} size={84} walking={walking} flip={left} />
      </div>
    </div>
  );
}
