// Did the child say the name of this letter? Lenient on purpose: young voices, single short words,
// and a recognizer that often writes a similar-sounding word (or "1000" for אלף).
import { normalize } from './speechMatch.js';
import { LETTERS, strip } from '../data/vocab.js';

const HEARD_AS = {
  א: ['אלפ', 'אלפא', '1000'], ב: ['בת', 'ביט', 'בט', 'בייט', 'בתי', 'bet'], ג: ['גמל', 'גימאל', 'גמאל', 'גימ'],
  ד: ['דלתי', 'דאלת', 'דלט'], ה: ['הי', 'היי', 'אה', 'הה', 'hey', 'hi'], ו: ['ואו', 'וב', 'בו', 'וואו', 'w', 'www'],
  ז: ['זיינ', 'זאינ', 'זה אינ'], ח: ['חט', 'חת', 'חטא', 'חייט', 'חיט'], ט: ['טט', 'תת', 'טאט', 'tet'],
  י: ['יוט', 'יודי', 'יו', 'יוד יוד'], כ: ['קפ', 'כאפ', 'חפ', 'כפית'], ל: ['לאמד', 'למדת', 'למדתי', 'לומד', 'לבד'],
  מ: ['מאמ', 'אמ', 'ממממ', 'mem', 'מימ'], נ: ['נונ נונ', 'נונה', 'noon'], ס: ['סמכ', 'סאמכ', 'שמח', 'סמח'],
  ע: ['אינ', 'איינ', 'עיינ', 'הינ', 'עינימ'], פ: ['פה', 'פיי', 'פאי', 'פי', 'pay'], צ: ['צדיק', 'צאדי', 'צאדיק', 'צד', 'צדיקימ'],
  ק: ['כופ', 'קופה', 'קוב', 'קופי'], ר: ['ראש', 'רש', 'רייש', 'גריש'], ש: ['סינ', 'שינה', 'שיינ', 'שנ'], ת: ['טו', 'תב', 'טב', 'טאו', 'תאב'],
};

// ט/ת, ע/א, כ/ק sound the same; doubled letters carry no sound. The first letter of ק/כ words stays apart through the ו.
const fold = (t) => normalize(t).replace(/ט/g, 'ת').replace(/ע/g, 'א').replace(/ק/g, 'כ').replace(/(.)\1+/g, '$1');
const nameOf = (ch) => normalize(strip(LETTERS.find((l) => l.ch === ch).name));

// The sound of the letter with any vowel: "גה", "גא", "ג ג ג". Letters that sound the same count for each other.
const SOUND = { א: 'אעה', ע: 'עאה', ה: 'הא', ב: 'ב', ו: 'ו', כ: 'כק', ק: 'קכ', ט: 'טת', ת: 'תט', ח: 'חכ', ס: 'ס', ש: 'ש' };
function saidSound(clean, ch) {
  const words = clean.split(' ').filter(Boolean);
  const first = `[${SOUND[ch] || ch}]`;
  return words.length > 0 && words.length < 6 && words.every((w) => new RegExp(`^(${first}[אהויע]{0,2})+$`).test(w) && w.length < 7);
}

function said(text, ch) {
  const clean = normalize(text);
  const words = clean.split(' ');
  if (words.includes(ch) || saidSound(clean, ch)) return true;
  // A word that is exactly another letter's name never counts for this one.
  const other = LETTERS.some((l) => l.ch !== ch && words.includes(nameOf(l.ch)));
  const forms = [nameOf(ch), ...(other ? [] : HEARD_AS[ch])];
  if (forms.some((f) => ` ${clean} `.includes(` ${f} `))) return true;
  if (other || clean.length < 2) return false;
  return words.some((w) => w.length > 1 && fold(w).length > 1 && fold(w) === fold(nameOf(ch)));
}

// Teaching only: the word that goes with the letter ("בית כמו בלון") or a word cut short, starting with the letter's name.
export function nearLetter(alternatives, ch) {
  const l = LETTERS.find((x) => x.ch === ch);
  const word = normalize(strip(l.anchor.n)); const name = nameOf(ch);
  if (matchLetter(alternatives, ch).other) return false;
  return alternatives.some((a) => normalize(a).split(' ').some((w) => w === word || (name.length > 2 && w.startsWith(name))));
}

// { ok, other } – `other` is a different letter that was clearly named.
export function matchLetter(alternatives, ch) {
  const alts = alternatives.map((a) => String(a || '').replace(/1[,.]000/g, '1000'));
  if (alts.some((a) => said(a, ch))) return { ok: true, other: null };
  const words = alts.flatMap((a) => normalize(a).split(' '));
  return { ok: false, other: LETTERS.find((l) => l.ch !== ch && words.includes(nameOf(l.ch)))?.ch || null };
}
