// What the child already says and writes alone, per letter: { א: { said: 'alone'|'help'|'notyet', wrote: ... } }.
// Kept in local preferences so the journey and free practice share it; cleared by the factory reset.
import { getPrefs, setPrefs } from './prefs.js';

export function saveLetter(ch, patch) {
  const all = getPrefs().letters || {};
  setPrefs({ letters: { ...all, [ch]: { ...all[ch], ...patch } } });
}
