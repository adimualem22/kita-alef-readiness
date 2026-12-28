// Draws kinetic sand on a canvas. Units: the letter box of letterStrokes.js, shifted into a 110 × 110 tray.
import { DIGIT_STROKES } from '../data/digitStrokes.js';
import { STROKES as LETTER_STROKES } from '../data/letterStrokes.js';

const STROKES = { ...LETTER_STROKES, ...DIGIT_STROKES };

export const TRAY = 660; // canvas pixels
const K = TRAY / 110;
const FINGER = 11; // radius of one handful, in tray units
const WIDE = 23;
const NARROW = { ה: 19, ק: 19, 6: 19, 8: 18, 9: 19, 10: 18 }; // shapes with a small gap that must stay open

export const SANDS = [
  { id: 'pink', name: 'ורוד', nameN: 'וָרֹד', rgb: [240, 98, 146] },
  { id: 'yellow', name: 'צהוב', nameN: 'צָהֹב', rgb: [250, 190, 50] },
  { id: 'green', name: 'ירוק', nameN: 'יָרֹק', rgb: [92, 184, 92] },
  { id: 'blue', name: 'כחול', nameN: 'כָּחֹל', rgb: [58, 150, 222] },
  { id: 'purple', name: 'סגול', nameN: 'סָגֹל', rgb: [150, 96, 205] },
  { id: 'rainbow', name: 'קשת', nameN: 'קֶשֶׁת', rgb: null },
];
const PLAIN = SANDS.filter((s) => s.rgb);

const canvas = (size) => { const c = document.createElement('canvas'); c.width = size; c.height = size; return c; };
const tone = (rgb, k) => `rgb(${rgb.map((v) => Math.max(0, Math.min(255, Math.round(v + k)))).join(',')})`;

// A tile of grains: many small dots, lighter and darker than the sand itself.
const tiles = {};
export function grains(id) {
  if (tiles[id]) return tiles[id];
  const { rgb } = SANDS.find((s) => s.id === id);
  const c = canvas(160); const g = c.getContext('2d');
  g.fillStyle = tone(rgb, 0); g.fillRect(0, 0, 160, 160);
  for (let i = 0; i < 5200; i += 1) {
    g.fillStyle = tone(rgb, (Math.random() - 0.5) * 105);
    const r = 1 + Math.random() * 1.8;
    g.fillRect(Math.random() * 160, Math.random() * 160, r, r);
  }
  tiles[id] = c;
  return c;
}
export const swatch = (id) => (id === 'rainbow' ? 'conic-gradient(#f06292,#fabe32,#5cb85c,#3a96de,#9660cd,#f06292)' : `url(${grains(id).toDataURL()})`);

function letterMask(ch) {
  const c = canvas(TRAY); const g = c.getContext('2d');
  const wide = NARROW[ch] || WIDE;
  const ys = STROKES[ch].flat().map((p) => p[1] + 3); // the tall ל and the long ק move until they are whole inside the tray
  const shift = Math.max(0, 4 + wide / 2 - Math.min(...ys)) + Math.min(0, 106 - wide / 2 - Math.max(...ys));
  g.scale(K, K); g.translate(5, 3 + shift);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = wide;
  STROKES[ch].forEach((s) => { g.beginPath(); s.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); });
  return c;
}

// The empty letter: a hollow pressed into the tray, dark along its upper edge and light along the lower one.
function drawHollow(target, mask) {
  const g = target.getContext('2d');
  const tint = (color) => { const c = canvas(TRAY); const t = c.getContext('2d'); t.drawImage(mask, 0, 0); t.globalCompositeOperation = 'source-in'; t.fillStyle = color; t.fillRect(0, 0, TRAY, TRAY); return c; };
  g.clearRect(0, 0, TRAY, TRAY);
  g.drawImage(tint('#fff7e2'), 0, 5);
  g.drawImage(tint('#9c7440'), 0, 0);
  const inner = canvas(TRAY); const n = inner.getContext('2d');
  n.drawImage(tint('#d9b77c'), 0, 9); n.globalCompositeOperation = 'destination-in'; n.drawImage(mask, 0, 0);
  g.drawImage(inner, 0, 0);
}

// One letter in the tray. put() adds a handful of sand and returns the filled share (0–1).
export function sandTray(ch, hollow, sand) {
  const mask = letterMask(ch);
  drawHollow(hollow, mask);
  const g = sand.getContext('2d');
  g.clearRect(0, 0, TRAY, TRAY);
  const px = mask.getContext('2d').getImageData(0, 0, TRAY, TRAY).data;
  const spots = [];
  for (let y = 1.5; y < 110; y += 3) for (let x = 1.5; x < 110; x += 3) if (px[(Math.floor(y * K) * TRAY + Math.floor(x * K)) * 4 + 3] > 128) spots.push([x, y]);
  const full = new Set();
  let way = 0; // how far the finger went, for the rainbow
  const pick = (color) => (color === 'rainbow' ? PLAIN[Math.floor(way / 14) % PLAIN.length].id : color);
  const blob = (x, y, r, id) => {
    g.fillStyle = g.createPattern(grains(id), 'repeat');
    const dot = (a, b, c) => { g.beginPath(); g.arc(a * K, b * K, c * K, 0, 7); g.fill(); };
    dot(x, y, r * 0.86);
    for (let i = 0; i < 9; i += 1) { const a = (i / 9) * 6.283 + Math.random(); dot(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * (0.2 + Math.random() * 0.16)); }
    for (let i = 0; i < 7; i += 1) { const a = Math.random() * 6.283; const d = r * (1.02 + Math.random() * 0.4); dot(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.35 + Math.random() * 0.6); } // loose crumbs
  };
  const trim = () => { g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-over'; };
  const cover = (x, y) => spots.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < FINGER * 0.95) full.add(i); });
  return {
    // From one point to the next, so that a quick finger leaves no holes.
    put([x0, y0], [x1, y1], color) {
      const far = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.ceil(far / 4));
      for (let i = 1; i <= n; i += 1) {
        const x = x0 + ((x1 - x0) * i) / n; const y = y0 + ((y1 - y0) * i) / n;
        way += far / n; blob(x, y, FINGER, pick(color)); cover(x, y);
      }
      trim();
      return full.size / spots.length;
    },
    // Fills the last corners by itself, a few at a time. Returns false when nothing is left.
    top(color) {
      const left = spots.map((s, i) => [s, i]).filter(([, i]) => !full.has(i));
      if (!left.length) return false;
      left.slice(0, Math.max(3, Math.ceil(left.length / 6))).forEach(([[x, y], i]) => { way += 3; blob(x, y, 5, pick(color)); full.add(i); });
      trim();
      return true;
    },
  };
}
