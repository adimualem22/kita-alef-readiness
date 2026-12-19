// Lenient matching of Hebrew speech-recognition transcripts for the "speak out loud" stage.
// Built for a 5–6 year old's pronunciation: tolerant of niqqud, final letters, vowel letters,
// the "ו" prefix, masculine/feminine number forms, digits and repeated words.

const NIQQUD = /[\u0591-\u05C7]/g;
const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };

export function normalize(text) {
  return String(text || '')
    .replace(NIQQUD, '')
    .replace(/[ךםןףץ]/g, (c) => FINALS[c])
    .replace(/[^\u05D0-\u05EA0-9a-z\s]/gi, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

// Consonant skeleton: drops the letters a recognizer often adds or drops for vowels (א ה ו י).
const skeleton = (w) => w.replace(/[אהוי]/g, '');

export function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= b.length; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

const close = (a, b) => {
  if (!a || !b) return false;
  if (a === b) return true;
  const allowed = Math.max(1, Math.floor(Math.max(a.length, b.length) / 3));
  return levenshtein(a, b) <= allowed;
};

// ---- numbers -------------------------------------------------------------
// Keys are normalized (no niqqud, final letters turned regular).
const NUM_WORDS = {
  'אחת': 1, 'אחד': 1, 'אחאת': 1,
  'שתימ': 2, 'שתיימ': 2, 'שנימ': 2, 'שניימ': 2, 'שני': 2, 'שתי': 2,
  'שלוש': 3, 'שלש': 3, 'שלושה': 3, 'שלשה': 3,
  'ארבע': 4, 'ארבעה': 4, 'ארבה': 4,
  'חמש': 5, 'חמישה': 5, 'חמשה': 5, 'חמיש': 5,
  'שש': 6, 'שישה': 6, 'ששה': 6, 'שיש': 6,
  'שבע': 7, 'שבעה': 7, 'שבה': 7,
  'שמונה': 8, 'שמונא': 8, 'שמונ': 8,
  'תשע': 9, 'תשעה': 9, 'תשה': 9,
  'עשר': 10, 'עשרה': 10, 'אשר': 10,
};

export const NUMBER_SPEECH = ['', 'אַחַת', 'שְׁתַּיִם', 'שָׁלוֹשׁ', 'אַרְבַּע', 'חָמֵשׁ', 'שֵׁשׁ', 'שֶׁבַע', 'שְׁמוֹנֶה', 'תֵּשַׁע', 'עֶשֶׂר'];
export const NUMBER_TEXT = ['', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר'];

function wordToNumber(w) {
  if (NUM_WORDS[w]) return NUM_WORDS[w];
  if (w.length > 2 && w[0] === 'ו' && NUM_WORDS[w.slice(1)]) return NUM_WORDS[w.slice(1)];
  return null;
}

// A run of digits like "12345678910" (the recognizer sometimes glues counting together).
function splitDigitRun(run) {
  const n = Number(run);
  if (run.length <= 2 && n >= 0 && n <= 20) return [n];
  const out = [];
  let i = 0;
  let expect = Number(run[0]) || 1;
  while (i < run.length) {
    const s = String(expect);
    if (run.startsWith(s, i)) { out.push(expect); i += s.length; expect += 1; } else { out.push(Number(run[i])); i += 1; expect = out[out.length - 1] + 1; }
  }
  return out;
}

// Every number heard, in order (digits and Hebrew words).
export function parseNumbers(text) {
  const out = [];
  normalize(text).split(' ').forEach((tok) => {
    if (!tok) return;
    const parts = tok.match(/\d+|[^\d]+/g) || [];
    parts.forEach((p) => {
      if (/^\d+$/.test(p)) out.push(...splitDigitRun(p));
      else { const n = wordToNumber(p); if (n) out.push(n); }
    });
  });
  return out;
}

// Counting from `from` up to `to`.
// Repeats and restarts (a number not bigger than the last good one) are ignored.
// A number bigger than the next expected one means the child skipped: the first missing number is the mistake.
// Returns { reached, next, wrongSaid, complete }: reached = last number said in order (from-1 if none).
export function evalCounting(text, from, to) {
  const heard = parseNumbers(text);
  let next = from;
  let wrongSaid = null;
  for (const n of heard) {
    if (next > to) break;
    if (n === next) next += 1;
    else if (n > next) { wrongSaid = n; break; }
  }
  return { reached: next - 1, next, wrongSaid, complete: next > to, heardAny: heard.length > 0 };
}

export function bestCounting(alternatives, from, to) {
  let best = null;
  alternatives.forEach((alt) => {
    const r = evalCounting(alt, from, to);
    if (!best || r.reached > best.reached || (r.reached === best.reached && !r.wrongSaid && best.wrongSaid)) best = r;
  });
  return best || evalCounting('', from, to);
}

// One number, e.g. "איזה מספר זה?". Returns { ok, said } where said is the number heard (or null).
export function matchNumber(alternatives, target) {
  let said = null;
  for (const alt of alternatives) {
    const nums = parseNumbers(alt);
    if (nums.includes(target)) return { ok: true, said: target };
    if (said == null && nums.length) [said] = nums;
  }
  return { ok: false, said };
}

// ---- names ---------------------------------------------------------------
export function matchName(alternatives, name) {
  const target = normalize(name).replace(/\s/g, '');
  if (!target) return { ok: false };
  const tSkel = skeleton(target);
  for (const alt of alternatives) {
    const norm = normalize(alt);
    const glued = norm.replace(/\s/g, '');
    if (glued.includes(target)) return { ok: true };
    const words = norm.split(' ').filter(Boolean);
    // single words and neighbouring pairs ("אני מיה", "קוראים לי נועה", or a name the recognizer split in two)
    const cands = [...words, ...words.slice(1).map((w, i) => words[i] + w)];
    for (const w of cands) {
      if (close(w, target)) return { ok: true };
      const s = skeleton(w);
      if (tSkel.length >= 2 && close(s, tSkel)) return { ok: true };
      if (w.length > 2 && (w[0] === 'ו' || w[0] === 'ה') && close(w.slice(1), target)) return { ok: true };
    }
  }
  return { ok: false };
}

// ---- colors --------------------------------------------------------------
export const COLORS = [
  { id: 'red', label: 'אדום', speech: 'אָדֹם', hex: '#ef4444', keys: ['אדומ', 'אדמ'] },
  { id: 'blue', label: 'כחול', speech: 'כָּחֹל', hex: '#3b82f6', keys: ['כחול', 'כחל'] },
  { id: 'yellow', label: 'צהוב', speech: 'צָהֹב', hex: '#facc15', keys: ['צהוב', 'צהב'] },
  { id: 'green', label: 'ירוק', speech: 'יָרֹק', hex: '#22c55e', keys: ['ירוק', 'ירק'] },
  { id: 'orange', label: 'כתום', speech: 'כָּתֹם', hex: '#f97316', keys: ['כתומ', 'כתמ'] },
  { id: 'purple', label: 'סגול', speech: 'סָגֹל', hex: '#a855f7', keys: ['סגול', 'סגל'] },
  { id: 'pink', label: 'ורוד', speech: 'וָרֹד', hex: '#f472b6', keys: ['ורוד', 'ורד'] },
  { id: 'black', label: 'שחור', speech: 'שָׁחֹר', hex: '#1f2937', keys: ['שחור', 'שחר'] },
  { id: 'brown', label: 'חום', speech: 'חוּם', hex: '#92400e', keys: ['חומ'] },
];

const stripGender = (w) => w.replace(/(ות|ים|ה)$/, '');

function colorOfWord(w) {
  const base = stripGender(w);
  const forms = [w, base, w.length > 2 && w[0] === 'ה' ? stripGender(w.slice(1)) : null].filter(Boolean);
  for (const f of forms) {
    const c = COLORS.find((col) => col.keys.includes(f));
    if (c) return c;
  }
  return null;
}

export function matchColor(alternatives, colorId) {
  let said = null;
  for (const alt of alternatives) {
    for (const w of normalize(alt).split(' ').filter(Boolean)) {
      const c = colorOfWord(w);
      if (c?.id === colorId) return { ok: true, said: c };
      if (c && !said) said = c;
    }
  }
  return { ok: false, said };
}
