// Compares finger strokes with the letter's strokes. Generous: looks for the shape, not for beauty.
import { STROKES } from '../data/letterStrokes.js';

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const lengthOf = (line) => line.slice(1).reduce((n, p, i) => n + dist(line[i], p), 0);

export function densify(line, gap = 3) {
  if (line.length < 2) return line;
  const out = [line[0]];
  for (let i = 1; i < line.length; i += 1) {
    const n = Math.max(1, Math.ceil(dist(line[i - 1], line[i]) / gap));
    for (let k = 1; k <= n; k += 1) out.push([line[i - 1][0] + ((line[i][0] - line[i - 1][0]) * k) / n, line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * k) / n]);
  }
  return out;
}
const near = (p, pts, tol) => pts.some((q) => dist(p, q) <= tol);
const share = (pts, others, tol) => (pts.length ? pts.filter((p) => near(p, others, tol)).length / pts.length : 0);

export const strokeCoverage = (stroke, ink, tol) => share(densify(stroke), ink.flatMap((l) => densify(l)), tol);

function compare(ch, ink, tol) {
  const drawn = ink.flatMap((l) => densify(l));
  const parts = STROKES[ch].map((s) => share(densify(s), drawn, tol));
  return { cover: Math.min(...parts), onLine: share(drawn, STROKES[ch].flatMap((s) => densify(s)), tol) };
}

const box = (pts) => { const x = pts.map((p) => p[0]); const y = pts.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
// Free writing may sit elsewhere or be a bit bigger or smaller: line it up with the letter first.
function align(ch, ink) {
  const a = box(ink.flat()); const b = box(STROKES[ch].flat());
  const size = (r) => Math.max(r[2] - r[0], r[3] - r[1], 1);
  const k = Math.min(1.7, Math.max(0.65, size(b) / size(a)));
  const mid = (r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const [ax, ay] = mid(a); const [bx, by] = mid(b);
  return ink.map((l) => l.map(([x, y]) => [(x - ax) * k + bx, (y - ay) * k + by]));
}

const thin = (lines) => lines.flatMap((l) => { const d = densify(l); return d.filter((_, i) => i % 2 === 0 || i === d.length - 1); });
const SHAPES = Object.fromEntries(Object.entries(STROKES).map(([c, ss]) => [c, ss.map((s) => densify(s, 6))]));
function avgGap(pts, others) {
  let sum = 0;
  for (const p of pts) {
    let m = 625;
    for (const q of others) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; if (d < m) m = d; }
    sum += Math.sqrt(m);
  }
  return sum / pts.length;
}
// How far the drawing is from a letter, in both directions (0 = identical).
function gap(ch, ink) {
  const drawn = thin(align(ch, ink));
  const parts = SHAPES[ch].map((s) => avgGap(s, drawn));
  return avgGap(drawn, SHAPES[ch].flat()) + avgGap(SHAPES[ch].flat(), drawn) + Math.max(...parts) * 0.5;
}

// Free writing: the drawing must be close to the letter, and no other letter may be clearly closer.
function checkFree(ch, ink) {
  const mine = gap(ch, ink);
  let like = null; let best = Infinity;
  // י is so small that any wobbly drawing resembles it once resized: it only competes with a short ו.
  const [, y0, , y1] = box(ink.flat());
  const rivals = Object.keys(STROKES).filter((c) => c !== ch && (c !== 'י' || (ch === 'ו' && y1 - y0 < 42)));
  rivals.forEach((c) => { const g = gap(c, ink); if (g < best) { best = g; like = c; } });
  if (best < mine * 0.8 && best < FREE_MAX) return { ok: false, reason: 'lookalike', like };
  return mine <= FREE_MAX ? { ok: true, reason: null } : { ok: false, reason: 'missing' };
}
const FREE_MAX = 19;

// free = no guide on screen. Returns { ok, reason: 'missing' | 'offline' | 'lookalike' | null, like }.
export function checkTrace(ch, ink, { free = false } = {}) {
  const lines = ink.filter((l) => l.length > 1);
  if (!lines.length) return { ok: false, reason: 'missing' };
  const want = STROKES[ch].reduce((n, s) => n + lengthOf(s), 0);
  const drawn = lines.reduce((n, l) => n + lengthOf(l), 0);
  if (drawn > want * 2.6) return { ok: false, reason: 'offline' };
  if (free) return drawn < want * 0.4 ? { ok: false, reason: 'missing' } : checkFree(ch, lines);
  const r = compare(ch, lines, 12);
  if (r.onLine < 0.72) return { ok: false, reason: 'offline' };
  return r.cover < 0.8 ? { ok: false, reason: 'missing' } : { ok: true, reason: null };
}
