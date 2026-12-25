// Short weekly summary for parents to share (WhatsApp / teacher). Built only from data on the device.
import { DOMAINS, DOMAIN_ORDER } from '../data/assessmentData.js';
import { ratingLabel } from '../data/practiceLabels.js';
import { streakDays } from './rewards.js';

const DAY = 86400000;
const fmt = (d) => new Date(d).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });
const uniq = (arr) => [...new Set(arr)];

export function weeklyStats(logs, now = Date.now()) {
  const from = now - 7 * DAY;
  const week = (logs || []).filter((l) => new Date(l.completedAt).getTime() > from);
  const days = uniq(week.map((l) => new Date(l.completedAt).toDateString())).length;
  const byDomain = Object.fromEntries(DOMAIN_ORDER.map((d) => [d, week.filter((l) => l.domain === d).length]));
  const easy = uniq(week.filter((l) => l.rating === 'easy').map((l) => l.title)).slice(0, 3);
  const hard = uniq(week.filter((l) => l.rating === 'hard').map((l) => l.title)).slice(0, 3);
  return { from, to: now, count: week.length, days, byDomain, easy, hard, streak: streakDays(logs, now), week };
}

export function weeklySummaryText({ profile, logs, runs, plan, now = Date.now() }) {
  const s = weeklyStats(logs, now);
  const name = profile?.firstName || 'הילד/ה';
  const last = [...(runs || [])].reverse().find((r) => r.status === 'completed');
  const mastered = (plan?.masteredSkills || []).length;
  const lines = [];
  lines.push(`🎒 סיכום שבועי – ${name}`);
  lines.push(`מ־${fmt(s.from)} עד ${fmt(s.to)}`);
  lines.push('');
  lines.push(`⭐ ${s.count} משימות תרגול ב־${s.days} ימים${s.streak > 1 ? ` · 🔥 ${s.streak} ימים ברצף` : ''}`);
  const dom = DOMAIN_ORDER.filter((d) => s.byDomain[d]).map((d) => `${DOMAINS[d].short} ${s.byDomain[d]}`);
  if (dom.length) lines.push(`תחומים: ${dom.join(' · ')}`);
  if (s.easy.length) lines.push(`😄 הלך בקלות: ${s.easy.join(', ')}`);
  if (s.hard.length) lines.push(`💪 ממשיכים לחזק: ${s.hard.join(', ')}`);
  if (mastered) lines.push(`✅ מיומנויות שנשלטו עד היום: ${mastered}`);
  if (last) lines.push(`📋 מבדק אחרון: ${new Date(last.completedAt).toLocaleDateString('he-IL')} (מבדק ${last.runNumber})`);
  if (!s.count) lines.push('השבוע עוד לא היו משימות תרגול – אפשר להתחיל ב־2 משימות קצרות ביום.');
  lines.push('');
  lines.push('מתוך האפליקציה "הדרך לכיתה א׳". כלי ביתי בלבד, לא אבחון.');
  return lines.join('\n');
}

export const weekRatingLabel = ratingLabel;
