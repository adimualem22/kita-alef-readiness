import React from 'react';
import { REWARDS } from '../data/characters.js';
import Painted, { isPainted, POSE } from './Painted.jsx';

// The child's animal as a drawn character (head, body, backpack, arms and legs that really walk).
const LOOK = {
  elephant: { fur: '#a9bcd6', dark: '#7f95b5', muzzle: '#a9bcd6', ears: 'huge', trunk: true, tail: 'thin' },
  monkey: { fur: '#a56d46', dark: '#7d4e30', muzzle: '#f3d2a8', ears: 'side', facePatch: true, tail: 'long' },
  rabbit: { fur: '#f7f3f0', dark: '#d8cdc6', muzzle: '#ffffff', ears: 'long', tail: 'puff' },
  bear: { fur: '#94603f', dark: '#6e452c', muzzle: '#e0b994', ears: 'round', tail: 'puff' },
  cat: { fur: '#f4a24f', dark: '#cf7a2a', muzzle: '#fff1de', ears: 'pointy', whiskers: true, tail: 'long' },
  dog: { fur: '#e0ad75', dark: '#8b5a3a', muzzle: '#fff3e2', ears: 'floppy', tail: 'long' },
  penguin: { fur: '#36446a', dark: '#26304d', muzzle: '#ffffff', ears: 'none', facePatch: true, beak: true, feet: '#f7a531' },
  owl: { fur: '#a37450', dark: '#7a5236', muzzle: '#f2dcc0', ears: 'pointy', facePatch: true, beak: true, feet: '#f7a531' },
  turtle: { fur: '#86cc72', dark: '#5da34a', muzzle: '#b5e3a5', ears: 'none', shell: '#4d8a5a' },
};
// Where each prize sits on the 100x124 drawing: [x, y, font size].
const WEAR = { cap: [50, 20, 34], tophat: [50, 16, 36], crown: [50, 16, 32], headset: [50, 42, 58], shades: [50, 48, 38], bow: [50, 76, 20], scarf: [50, 84, 26] };

function Ears({ l }) {
  switch (l.ears) {
    case 'round': return <><circle cx="28" cy="19" r="9" fill={l.fur} /><circle cx="72" cy="19" r="9" fill={l.fur} /><circle cx="28" cy="19" r="4.5" fill={l.dark} /><circle cx="72" cy="19" r="4.5" fill={l.dark} /></>;
    case 'huge': return <><ellipse cx="17" cy="42" rx="16" ry="20" fill={l.dark} /><ellipse cx="83" cy="42" rx="16" ry="20" fill={l.dark} /><ellipse cx="19" cy="43" rx="10" ry="14" fill="#f2c4cf" /><ellipse cx="81" cy="43" rx="10" ry="14" fill="#f2c4cf" /></>;
    case 'side': return <><circle cx="22" cy="42" r="10" fill={l.fur} /><circle cx="78" cy="42" r="10" fill={l.fur} /><circle cx="22" cy="42" r="5.5" fill={l.muzzle} /><circle cx="78" cy="42" r="5.5" fill={l.muzzle} /></>;
    case 'long': return <><ellipse cx="38" cy="12" rx="7" ry="19" fill={l.fur} stroke={l.dark} /><ellipse cx="62" cy="12" rx="7" ry="19" fill={l.fur} stroke={l.dark} /><ellipse cx="38" cy="13" rx="3.4" ry="13" fill="#f7b6c2" /><ellipse cx="62" cy="13" rx="3.4" ry="13" fill="#f7b6c2" /></>;
    case 'pointy': return <><path d="M25 32 L27 7 L46 20 Z" fill={l.fur} /><path d="M75 32 L73 7 L54 20 Z" fill={l.fur} /><path d="M30 24 L31 14 L39 20 Z" fill={l.dark} /><path d="M70 24 L69 14 L61 20 Z" fill={l.dark} /></>;
    default: return null;
  }
}

// Prizes on the painted animals: [left %, top %, size relative to the picture]. The scarf is already painted.
const PAINTED_WEAR = { cap: [54, 6, 0.3], tophat: [54, 2, 0.34], crown: [54, 3, 0.28], headset: [53, 24, 0.44], shades: [57, 25, 0.32], bow: [58, 58, 0.18] };

function PaintedHero({ id, acc, size, mood, walking, flip }) {
  const wear = acc && PAINTED_WEAR[acc.id];
  const frame = walking ? POSE.walk : mood === 'cheer' ? POSE.cheer : mood === 'try' ? POSE.listen : POSE.idle;
  return (
    <div aria-hidden className={`hero relative ${walking ? 'waddle-bob' : `animal-${mood}`}`} style={{ width: size * 1.2, height: size * 1.2 }}>
      <div className="h-full w-full" style={{ transform: flip ? 'scaleX(-1)' : undefined }}>
        <Painted strip={id} frame={frame} className={walking ? 'waddle' : ''} />
        {wear && <span className="absolute -translate-x-1/2 -translate-y-1/2 leading-none" style={{ left: `${wear[0]}%`, top: `${wear[1]}%`, fontSize: size * 1.2 * wear[2] }}>{acc.emoji}</span>}
      </div>
    </div>
  );
}

export default function Hero({ id = 'lion', accessory, size = 72, mood = 'idle', walking = false, flip = false }) {
  const l = LOOK[id] || LOOK.bear;
  const acc = REWARDS.find((r) => r.id === accessory && r.kind === 'acc');
  if (isPainted(id)) return <PaintedHero {...{ id, acc, size, mood, walking, flip }} />;
  const wear = acc && WEAR[acc.id];
  const feet = l.feet || l.dark;
  return (
    <svg viewBox="-6 -10 112 136" width={size} height={size * (136 / 112)} aria-hidden
      className={`hero ${walking ? 'hero-walk' : `animal-${mood}`}`} style={{ overflow: 'visible' }}>
      <ellipse cx="50" cy="121" rx="25" ry="4" fill="rgba(36,30,68,.18)" />
      <g transform={flip ? 'translate(100 0) scale(-1 1)' : undefined}>
        {l.tail === 'long' && <g className="hero-tail"><path d="M66 98 Q92 100 86 74" fill="none" stroke={l.fur} strokeWidth="6" strokeLinecap="round" /></g>}
        {l.tail === 'thin' && <path d="M67 96 Q80 98 80 106" fill="none" stroke={l.dark} strokeWidth="3" strokeLinecap="round" />}
        {l.tail === 'puff' && <circle cx="70" cy="100" r="7" fill={l.muzzle} />}
        {/* backpack */}
        <rect x="27" y="72" width="46" height="32" rx="12" fill="#5b63e6" />
        <g className="hero-leg hero-leg-a"><rect x="35" y="100" width="12" height="18" rx="6" fill={l.fur} /><ellipse cx="40" cy="118" rx="9" ry="4.5" fill={feet} /></g>
        <g className="hero-leg hero-leg-b"><rect x="53" y="100" width="12" height="18" rx="6" fill={l.fur} /><ellipse cx="60" cy="118" rx="9" ry="4.5" fill={feet} /></g>
        <g className="hero-arm hero-arm-a"><rect x="25" y="76" width="10" height="23" rx="5" fill={l.fur} stroke={l.dark} strokeWidth=".8" /></g>
        <g className="hero-arm hero-arm-b"><rect x="65" y="76" width="10" height="23" rx="5" fill={l.fur} stroke={l.dark} strokeWidth=".8" /></g>
        <ellipse cx="50" cy="88" rx="19" ry="21" fill={l.shell || l.fur} />
        <ellipse cx="50" cy="91" rx="12.5" ry="15" fill={l.muzzle} />
        <path d="M37 73 V97 M63 73 V97" stroke="#5b63e6" strokeWidth="4" strokeLinecap="round" />
        {/* head */}
        <Ears l={l} />
        <ellipse cx="50" cy="44" rx="28" ry="26" fill={l.fur} />
        {l.ears === 'floppy' && <><ellipse cx="24" cy="42" rx="8" ry="18" fill={l.dark} transform="rotate(12 24 42)" /><ellipse cx="76" cy="42" rx="8" ry="18" fill={l.dark} transform="rotate(-12 76 42)" /></>}
        {l.facePatch && <><circle cx="40" cy="44" r="13" fill={l.muzzle} /><circle cx="60" cy="44" r="13" fill={l.muzzle} /><ellipse cx="50" cy="55" rx="17" ry="12" fill={l.muzzle} /></>}
        {!l.facePatch && !l.trunk && <ellipse cx="50" cy="55" rx="14" ry="10" fill={l.muzzle} />}
        <g className="hero-eyes">
          <circle cx="39" cy="42" r="5" fill="#241e44" /><circle cx="61" cy="42" r="5" fill="#241e44" />
          <circle cx="41" cy="40" r="1.8" fill="#fff" /><circle cx="63" cy="40" r="1.8" fill="#fff" />
        </g>
        <circle cx="30" cy="52" r="4.5" fill="#ff9a9a" opacity=".55" /><circle cx="70" cy="52" r="4.5" fill="#ff9a9a" opacity=".55" />
        {l.beak ? <path d="M43 50 L57 50 L50 60 Z" fill="#f7a531" /> : l.trunk ? (
          <><path d="M50 50 Q50 70 60 73" fill="none" stroke={l.dark} strokeWidth="13" strokeLinecap="round" /><path d="M50 50 Q50 70 60 73" fill="none" stroke={l.fur} strokeWidth="10.5" strokeLinecap="round" /></>
        ) : (
          <><ellipse cx="50" cy="50.5" rx="4.2" ry="3" fill="#4a2f2a" /><path d="M43 56 Q50 63 57 56" fill="none" stroke="#4a2f2a" strokeWidth="2" strokeLinecap="round" /></>
        )}
        {l.whiskers && <path d="M34 54 L20 51 M34 57 L21 59 M66 54 L80 51 M66 57 L79 59" stroke="#8a6a55" strokeWidth="1.2" strokeLinecap="round" />}
        {wear && <text x={wear[0]} y={wear[1]} fontSize={wear[2]} textAnchor="middle" dominantBaseline="central">{acc.emoji}</text>}
      </g>
    </svg>
  );
}
