// Follows a child who says the alphabet in order, from what the speech recognizer wrote.
import { normalize } from './speechMatch.js';
import { matchLetter } from './letterMatch.js';
import { LETTERS, strip } from '../data/vocab.js';

const ORDER = LETTERS.map((l) => l.ch);
const NAMES = LETTERS.map((l) => normalize(strip(l.name)));
const MAX_GAP = 2; // letters the recognizer (or the child) may drop before a clearly named later one

// Walks one transcript. next = index of the letter expected now.
function walk(text, next) {
  let pos = next;
  const missed = [];
  const words = normalize(String(text || '').replace(/1[,.]000/g, '1000')).split(' ').filter(Boolean);
  words.forEach((w) => {
    if (pos >= ORDER.length) return;
    // letters written together: "אבגד"
    if (w.length > 2 && ORDER.join('').startsWith(w, pos)) { pos += w.length; return; }
    // an exact name further on wins over a loose match of the expected letter
    for (let k = 1; k <= MAX_GAP; k += 1) {
      if (NAMES[pos + k] === w || ORDER[pos + k] === w) { for (let i = 0; i < k; i += 1) missed.push(ORDER[pos + i]); pos += k + 1; return; }
    }
    if (matchLetter([w], ORDER[pos]).ok) pos += 1;
  });
  return { next: pos, missed };
}

// Best reading of all the alternatives. The child may also start again from the beginning.
export function followAlphabet(alternatives, next, start = 0) {
  let best = { next, missed: [] };
  alternatives.forEach((alt) => {
    [next, start].forEach((from) => {
      const r = walk(alt, from);
      const missed = r.missed.filter((ch) => ORDER.indexOf(ch) >= next); // earlier letters were already heard
      if (r.next > best.next || (r.next === best.next && r.next > next && missed.length < best.missed.length)) best = { next: r.next, missed };
    });
  });
  return best;
}
