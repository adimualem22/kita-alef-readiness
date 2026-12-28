// Offline Web Audio sound effects: marimba taps, chimes, sparkle. No external files.
import { getPrefs } from './prefs.js';

let ctx = null;
const getCtx = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
  }
  return ctx;
};

export function unlockAudio() {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

function note(freq, start, dur, { type = 'sine', gain = 0.18, overtone = true } = {}) {
  const c = getCtx();
  if (!c || !getPrefs().sfx) return;
  const t0 = c.currentTime + start;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(c.destination);
  const o = c.createOscillator();
  o.type = type; o.frequency.value = freq;
  o.connect(g); o.start(t0); o.stop(t0 + dur + 0.05);
  if (overtone) {
    const g2 = c.createGain();
    g2.gain.setValueAtTime(gain * 0.3, t0);
    g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.4);
    g2.connect(c.destination);
    const o2 = c.createOscillator();
    o2.type = 'sine'; o2.frequency.value = freq * 4;
    o2.connect(g2); o2.start(t0); o2.stop(t0 + dur * 0.4 + 0.05);
  }
}

// Fingers in sand: a short, soft rustle.
let rustle = null;
export function sandHush() {
  const c = getCtx();
  if (!c || !getPrefs().sfx) return;
  if (!rustle) {
    rustle = c.createBuffer(1, Math.floor(c.sampleRate * 0.25), c.sampleRate);
    const d = rustle.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / d.length);
  }
  const s = c.createBufferSource(); const f = c.createBiquadFilter(); const g = c.createGain();
  s.buffer = rustle; s.playbackRate.value = 0.85 + Math.random() * 0.3;
  f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.6; g.gain.value = 0.07;
  s.connect(f); f.connect(g); g.connect(c.destination); s.start();
}

// A warm hand drum: a low tone that falls quickly, with a short slap on top.
export function drumHit() {
  const c = getCtx();
  if (!c || !getPrefs().sfx) return;
  const t0 = c.currentTime; const g = c.createGain(); const o = c.createOscillator();
  o.frequency.setValueAtTime(210, t0); o.frequency.exponentialRampToValueAtTime(85, t0 + 0.13);
  g.gain.setValueAtTime(0.5, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.4);
  o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + 0.42);
  note(420, 0, 0.07, { type: 'triangle', gain: 0.14, overtone: false });
}

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
let last = 0;
export function tapSound() { last = (last + 1 + Math.floor(Math.random() * 3)) % PENTA.length; note(PENTA[last], 0, 0.45); }
export function successChime() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * 0.11, 0.7, { type: 'triangle', gain: 0.16 })); }
export function sparkle() { [1568, 2093, 2637, 3136].forEach((f, i) => note(f, i * 0.07, 0.35, { gain: 0.07, overtone: false })); }
// Warm, gentle "try again" cue. Deliberately not a buzz or error tone.
export function softTry() { note(440, 0, 0.5, { type: 'triangle', gain: 0.1 }); note(494, 0.12, 0.5, { type: 'triangle', gain: 0.08 }); }
