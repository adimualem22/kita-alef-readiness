// Hebrew TTS manager tuned for Android Chrome.
// - async voice discovery (voiceschanged + 2s poll), matches "he" and legacy "iw"
// - never speaks Hebrew with a non-Hebrew voice
// - falls back to "Parent Read-Aloud Mode" when no voice exists or an utterance fails to start in 1500ms
import { getPrefs, setPrefs } from './prefs.js';

const RATE = 0.88;
const PITCH = 1.05;
const START_TIMEOUT = 1500;
export const TEST_PHRASE = 'שָׁלוֹם! בּוֹא נְשַׂחֵק יַחַד בַּדֶּרֶךְ לְכִתָּה אָלֶף!';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
const listeners = new Set();
let token = 0;
let startTimer = null;
let snap = { heVoices: [], voiceURI: '', ready: false, noVoice: false, fallback: false, lastScript: '', speaking: false };

const emit = (patch) => { snap = { ...snap, ...patch }; listeners.forEach((l) => l()); };
export const subscribeAudio = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const getAudioSnapshot = () => snap;

export const isHebrewVoice = (v) => {
  const l = (v.lang || '').toLowerCase().replace('_', '-');
  return l.startsWith('he') || l.startsWith('iw');
};

function rank(v) {
  let s = 0;
  if ((v.lang || '').toLowerCase().replace('_', '-') === 'he-il') s += 3;
  if (/google/i.test(v.name)) s += 2;
  if (v.localService) s += 1;
  return s;
}

function chosenVoice() {
  const list = snap.heVoices;
  if (!list.length) return null;
  const pref = getPrefs().voiceURI;
  return list.find((v) => v.voiceURI === pref) || list[0];
}

function refreshVoices() {
  if (!synth) { emit({ ready: true, noVoice: true, fallback: true }); return; }
  const he = (synth.getVoices() || []).filter(isHebrewVoice).sort((a, b) => rank(b) - rank(a));
  const changed = he.length !== snap.heVoices.length || he.some((v, i) => v.voiceURI !== snap.heVoices[i]?.voiceURI);
  if (changed) emit({ heVoices: he });
  if (he.length && snap.noVoice) emit({ noVoice: false, fallback: false });
}

let started = false;
export function initVoices() {
  if (started) return;
  started = true;
  if (!synth) { emit({ ready: true, noVoice: true, fallback: true }); return; }
  refreshVoices();
  synth.onvoiceschanged = refreshVoices;
  const t0 = Date.now();
  const poll = setInterval(() => {
    refreshVoices();
    if (snap.heVoices.length || Date.now() - t0 > 2000) {
      clearInterval(poll);
      const none = snap.heVoices.length === 0;
      emit({ ready: true, noVoice: none, fallback: none ? true : snap.fallback });
    }
  }, 250);
}

export const setScript = (text) => emit({ lastScript: text });

export function setVoice(uri) { setPrefs({ voiceURI: uri }); emit({ voiceURI: uri }); }

const splitText = (t) => t.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);

export function stopSpeech() {
  token += 1;
  clearTimeout(startTimer);
  if (synth) synth.cancel();
  emit({ speaking: false });
}

// Resolves { mode: 'voice' | 'parent', ok }
export function speak(text) {
  return new Promise((resolve) => {
    token += 1;
    const my = token;
    clearTimeout(startTimer);
    emit({ lastScript: text });
    const voice = chosenVoice();
    if (!synth || !voice) {
      if (synth) synth.cancel();
      emit({ fallback: true, speaking: false });
      resolve({ mode: 'parent', ok: false });
      return;
    }
    synth.cancel();
    const chunks = splitText(text);
    const failOver = () => {
      if (my !== token) return;
      synth.cancel();
      emit({ fallback: true, speaking: false });
      resolve({ mode: 'parent', ok: false });
    };
    const run = (i) => {
      if (my !== token) { resolve({ mode: 'voice', ok: false }); return; }
      if (i >= chunks.length) { emit({ speaking: false }); resolve({ mode: 'voice', ok: true }); return; }
      const u = new SpeechSynthesisUtterance(chunks[i]);
      u.voice = voice;
      u.lang = voice.lang || 'he-IL';
      u.rate = RATE;
      u.pitch = PITCH;
      if (i === 0) startTimer = setTimeout(failOver, START_TIMEOUT);
      u.onstart = () => {
        if (my !== token) return;
        if (i === 0) { clearTimeout(startTimer); emit({ fallback: false, speaking: true }); }
      };
      u.onend = () => run(i + 1);
      u.onerror = (e) => {
        if (my !== token) return;
        if (e && (e.error === 'canceled' || e.error === 'interrupted')) return;
        clearTimeout(startTimer);
        failOver();
      };
      synth.speak(u);
    };
    run(0);
  });
}
