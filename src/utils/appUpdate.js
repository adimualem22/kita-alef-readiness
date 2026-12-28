// An installed app stays open in the phone's memory for days and would keep showing the old version.
// So whenever the app comes back to the screen, or the map opens, it asks the site for the current version, and loads it
// only while the map is on screen: a child is never thrown out of the middle of a game.
const MARK = 'kita-alef-updated-to';
const EVERY = 60000;
const own = () => document.querySelector('script[type="module"][src*="index-"]')?.getAttribute('src')?.split('/').pop();
let last = 0;

// The file name of a newer version, or null when this one is current. Throws without internet.
export async function newerVersion() {
  const mine = own();
  if (!mine) return null; // development server
  const res = await fetch(`./?v=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('offline');
  const live = (await res.text()).match(/index-[\w-]+\.js/)?.[0];
  return live && live !== mine ? live : null;
}

export async function updateIfSafe() {
  if (document.visibilityState !== 'visible' || Date.now() - last < EVERY) return;
  last = Date.now();
  try {
    const v = await newerVersion();
    // Once for each version: if the phone still serves the old one, do not reload again and again.
    if (!v || sessionStorage.getItem(MARK) === v || !document.querySelector('[data-map]')) return;
    sessionStorage.setItem(MARK, v);
    window.location.reload();
  } catch { /* no internet: keep playing */ }
}

export function watchForUpdates() {
  document.addEventListener('visibilitychange', updateIfSafe);
  window.addEventListener('pageshow', updateIfSafe);
}
