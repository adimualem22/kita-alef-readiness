// UI preferences kept in localStorage (Gemini key never leaves the device and is never exported).
const KEY = 'kita-alef-prefs-v1';
const DEFAULTS = { geminiKey: '', voiceURI: '', autoRead: true, sfx: true, lastBackupAt: '', installDismissed: false, stickersSeen: -1, letters: {} };
let cache = null;
const listeners = new Set();

function read() {
  if (cache) return cache;
  try { cache = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { cache = { ...DEFAULTS }; }
  return cache;
}
export const getPrefs = () => read();
export function setPrefs(patch) {
  cache = { ...read(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* storage unavailable: keep in memory */ }
  listeners.forEach((l) => l());
}
export const subscribePrefs = (l) => { listeners.add(l); return () => listeners.delete(l); };
export const getPrefsSnapshot = () => read();
// Preferences that are safe to export (no API key).
export const exportablePrefs = () => { const p = read(); return { voiceURI: p.voiceURI, autoRead: p.autoRead, sfx: p.sfx, letters: p.letters }; };
