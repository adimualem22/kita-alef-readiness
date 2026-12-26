// CI smoke test: opens the built app in a phone-sized Chromium, walks the main screens,
// fails on any page error, and saves screenshots (uploaded as a workflow artifact).
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const URL = process.env.APP_URL || 'http://localhost:4173/';
mkdirSync('shots', { recursive: true });
const errors = [];
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'he-IL', isMobile: true, hasTouch: true })).newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) errors.push(`console: ${m.text()}`); });
const shot = async (name) => {
  await page.waitForTimeout(700);
  const buf = await page.screenshot({ path: `shots/${name}.jpg`, type: 'jpeg', quality: 55 });
  // Also print the picture into the log, so it can be read where artifact downloads are blocked.
  if (process.env.PRINT_SHOTS) console.log(`@@SHOT ${name} ${buf.toString('base64')}`);
};
const tapText = (t) => page.getByText(t, { exact: false }).first().click();

await page.goto(URL); await shot('01-welcome');
await tapText('בואו נתחיל');
await page.locator('input').first().fill('מיה');
await page.locator('select').first().selectOption('3');
await page.getByRole('button', { name: 'מתחילים' }).click();
await page.getByRole('button', { name: /טריצרטופס/ }).click();
await page.getByRole('button', { name: /בוחרים בו/ }).click();
await shot('02-journey');

await page.getByRole('button', { name: /המשימות/ }).click();
await shot('03-practice-empty');
await tapText('תוכנית פתיחה');
await shot('04-practice-plan');

// Seed seven practice missions (as if done over the last days) and reload: two stickers should open.
await page.evaluate(async () => {
  const db = await new Promise((res, rej) => { const r = indexedDB.open('kita-alef-db'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const t = db.transaction('practiceLogs', 'readwrite'); const s = t.objectStore('practiceLogs');
  const doms = ['cognitive', 'motor', 'emotional', 'social'];
  for (let i = 0; i < 7; i++) s.put({ id: `seed-${i}`, activityId: 'x', title: `משימה ${i + 1}`, skill: 'counting', domain: doms[i % 4], completedAt: new Date(Date.now() - (i % 3) * 86400000).toISOString(), rating: i % 3 === 0 ? 'hard' : 'easy', photo: null });
  await new Promise((res) => { t.oncomplete = res; });
  db.close();
});
await page.reload();
await shot('05-journey-sticker-modal');
const modal = await page.getByText('מדבקה חדשה!').count();
if (!modal) errors.push('sticker modal did not appear');
await page.getByRole('dialog').getByRole('button', { name: /לאלבום/ }).click();
await shot('06-album');
await page.mouse.wheel(0, 900); await shot('07-album-scrolled');

await page.getByRole('button', { name: /המשימות/ }).click();
await page.getByRole('button', { name: /וואו, תודה/ }).click(); // new prize for the animal, shown after the sticker
await shot('08-practice-streak');
await page.getByRole('button', { name: /הורים/ }).click(); await shot('09-parent-gate');
const q = await page.locator('[dir="ltr"]').filter({ hasText: '+' }).first().innerText();
const [a, b] = q.match(/\d+/g).map(Number);
await page.getByLabel('תשובה').fill(String(a + b));
await page.getByRole('button', { name: 'כניסה' }).click();
await shot('10-parent-dashboard');
await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
await tapText('שיתוף סיכום שבועי');
await shot('11-weekly-summary');

await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('smoke ok');
