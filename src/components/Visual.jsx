import React from 'react';

function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function Emojis({ emoji, n, layout, seed = 1, size }) {
  const fs = size || (n > 12 ? 26 : n > 8 ? 32 : 38);
  if (layout === 'scatter') {
    const cols = Math.ceil(Math.sqrt(n * 1.5));
    const rows = Math.ceil(n / cols);
    const r = rng(seed);
    const cells = Array.from({ length: cols * rows }, (_, i) => i).sort(() => r() - 0.5).slice(0, n);
    return (
      <div className="relative w-full" style={{ height: rows * (fs + 14) + 10 }} aria-label={`${n} פריטים`}>
        {cells.map((c, i) => {
          const cx = ((c % cols) + 0.15 + r() * 0.5) / cols * 100;
          const cy = ((Math.floor(c / cols)) + 0.1 + r() * 0.5) / rows * 100;
          return <span key={i} className="absolute leading-none" style={{ left: `${cx}%`, top: `${cy}%`, fontSize: fs }}>{emoji}</span>;
        })}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap justify-center gap-1" style={{ maxWidth: 5 * (fs + 12) }} aria-label={`${n} פריטים`}>
      {Array.from({ length: n }).map((_, i) => <span key={i} style={{ fontSize: fs, lineHeight: 1.1 }}>{emoji}</span>)}
    </div>
  );
}

export function ShapeSvg({ shape, color = '#38bdf8', size = 84, stroke = '#0f172a22' }) {
  const p = { fill: color, stroke, strokeWidth: 3 };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={shape}>
      {shape === 'circle' && <circle cx="50" cy="50" r="40" {...p} />}
      {shape === 'square' && <rect x="14" y="14" width="72" height="72" rx="3" {...p} />}
      {shape === 'triangle' && <polygon points="50,12 90,86 10,86" {...p} />}
      {shape === 'rectangle' && <rect x="6" y="28" width="88" height="44" rx="3" {...p} />}
    </svg>
  );
}

function Scene({ rel, boxes }) {
  const box = (x, y) => <rect key={`${x}-${y}`} x={x} y={y} width="30" height="26" rx="3" fill="#fbbf24" stroke="#b45309" strokeWidth="2" />;
  const ball = (cx, cy) => <circle cx={cx} cy={cy} r="9" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />;
  let content;
  switch (rel) {
    case 'above': content = <>{box(45, 52)}{ball(60, 22)}</>; break;
    case 'below': content = <>{box(45, 10)}{ball(60, 62)}</>; break;
    case 'beside': content = <>{box(30, 34)}{ball(72, 56)}</>; break;
    case 'right': content = <>{box(14, 34)}{ball(104, 52)}</>; break;
    case 'left': content = <>{box(76, 34)}{ball(16, 52)}</>; break;
    default: content = <>{box(10, 34)}{box(80, 34)}{ball(60, 52)}</>;
  }
  return <svg width="130" height="90" viewBox="0 0 120 80" role="img" aria-label={boxes === 2 ? 'כדור בין שתי קופסאות' : 'כדור וקופסה'}>{content}</svg>;
}

export default function Visual({ v, small }) {
  if (!v) return null;
  switch (v.t) {
    case 'emojis': return <Emojis {...v} size={small ? 20 : undefined} />;
    case 'shape': return <ShapeSvg shape={v.shape} color={v.color} size={small ? 72 : 96} />;
    case 'scene': return <Scene rel={v.rel} boxes={v.boxes} />;
    case 'big': return <div className="text-7xl leading-none" aria-hidden>{v.text}</div>;
    case 'pattern':
      return (
        <div className="flex flex-wrap items-center justify-center gap-2" dir="ltr">
          {v.tokens.map((tk, i) => tk === '?'
            ? <span key={i} className="flex h-12 w-12 items-center justify-center rounded-xl border-4 border-dashed border-sky-300 text-2xl text-sky-400">?</span>
            : <span key={i} className="text-4xl leading-none">{tk}</span>)}
        </div>
      );
    case 'plus':
      return (
        <div className="flex items-center justify-center gap-3">
          <Emojis emoji={v.emoji} n={v.a} layout="grid" size={30} /><span className="text-4xl font-bold text-sky-500">+</span><Emojis emoji={v.emoji} n={v.b} layout="grid" size={30} />
        </div>
      );
    case 'takeaway':
      return (
        <div className="flex flex-wrap justify-center gap-1" style={{ maxWidth: 300 }}>
          {Array.from({ length: v.n }).map((_, i) => (
            <span key={i} className="text-4xl leading-none" style={{ opacity: i >= v.n - v.k ? 0.22 : 1, filter: i >= v.n - v.k ? 'grayscale(1)' : 'none' }}>{v.emoji}</span>
          ))}
        </div>
      );
    default: return null;
  }
}
