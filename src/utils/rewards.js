// Rewards derived only from data the app already stores (assessment stars + practice logs),
// so nothing new needs saving or backing up, and older backups keep working.
export const STARS_PER_STICKER = 3;

export const STICKER_PAGES = [
  { id: 'farm', title: 'בחווה', bg: 'from-mint-100 to-sun-100', items: [
    ['🐮', 'פָּרָה'], ['🐷', 'חֲזִיר'], ['🐔', 'תַּרְנְגֹלֶת'], ['🐴', 'סוּס'], ['🐑', 'כִּבְשָׂה'], ['🐶', 'כֶּלֶב'],
  ] },
  { id: 'sea', title: 'בים', bg: 'from-sky-100 to-mint-100', items: [
    ['🐳', 'לִוְיָתָן'], ['🐙', 'תְּמָנוּן'], ['🐠', 'דָּג'], ['🦀', 'סַרְטָן'], ['🐢', 'צָב'], ['🐬', 'דּוֹלְפִין'],
  ] },
  { id: 'jungle', title: 'בג׳ונגל', bg: 'from-mint-100 to-mint-200', items: [
    ['🦁', 'אַרְיֵה'], ['🐵', 'קוֹף'], ['🐘', 'פִּיל'], ['🦒', 'גִ׳ירָפָה'], ['🐯', 'נָמֵר'], ['🦜', 'תֻּכִּי'],
  ] },
  { id: 'space', title: 'בחלל', bg: 'from-sky-200 to-sky-100', items: [
    ['🚀', 'חֲלָלִית'], ['🌙', 'יָרֵחַ'], ['⭐', 'כּוֹכָב'], ['🪐', 'כּוֹכַב לֶכֶת'], ['👽', 'חַיְזָר'], ['☄️', 'כּוֹכָב שָׁבִיט'],
  ] },
  { id: 'school', title: 'בכיתה א׳', bg: 'from-sun-100 to-sun-200', items: [
    ['🎒', 'יַלְקוּט'], ['✏️', 'עִפָּרוֹן'], ['📚', 'סְפָרִים'], ['🖍️', 'צְבָעִים'], ['✂️', 'מִסְפָּרַיִם'], ['🏆', 'גָּבִיעַ'],
  ] },
];

export const STICKERS = STICKER_PAGES.flatMap((p) => p.items.map(([emoji, name], i) => ({ id: `${p.id}-${i}`, emoji, name, page: p.id })));

export function totalStars(runs, logs) {
  const fromRuns = (runs || []).reduce((n, r) => n + Object.values(r.taskResults || {}).filter((x) => x.done && !x.skipped).length, 0);
  return fromRuns + (logs || []).length;
}

export function stickersUnlocked(stars) {
  return Math.min(STICKERS.length, Math.floor(stars / STARS_PER_STICKER));
}

const dayStr = (d) => new Date(d).toDateString();

// Consecutive days with at least one practice mission, ending today (or yesterday, so the streak
// is not shown as lost before the child had a chance to play today).
export function streakDays(logs, now = Date.now()) {
  const days = new Set((logs || []).map((l) => dayStr(l.completedAt)));
  let d = new Date(now);
  if (!days.has(dayStr(d))) d = new Date(now - 86400000);
  let n = 0;
  while (days.has(dayStr(d))) { n += 1; d = new Date(d.getTime() - 86400000); }
  return n;
}
