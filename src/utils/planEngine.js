// Adaptive plan: builds the plan from a report, picks daily activities, applies mastery rules.
import { LIBRARY, getActivity, activitiesForSkill } from '../data/activityLibrary.js';
import { DOMAIN_ORDER } from '../data/assessmentData.js';

const dayKey = (iso) => (iso ? new Date(iso).toDateString() : '');
const daysSince = (iso, now) => (iso ? Math.floor((now - new Date(iso).getTime()) / 86400000) : null);

const entry = (a) => ({ ...a, status: 'active', easyStreak: 0, doneCount: 0, lastDoneAt: null, hintBoost: false, priority: a.priority ?? 50 });

export function buildPlan(report, run) {
  return {
    id: `plan-${Date.now()}`, createdAt: new Date().toISOString(), basedOnRunId: run.id, source: report.source,
    activities: (report.personalizedActivities || []).map(entry), masteredSkills: [],
  };
}

// Sound games wait while letter names are still being practised.
const AFTER_LETTERS = ['syllables', 'rhyme', 'openingSound', 'closingSound'];

export function pickToday(plan, logs, now = Date.now(), n = 2) {
  if (!plan) return { picks: [], doneToday: 0 };
  const today = new Date(now).toDateString();
  const doneToday = logs.filter((l) => dayKey(l.completedAt) === today).length;
  const learningLetters = plan.activities.some((a) => a.status === 'active' && a.skill === 'letterNames');
  const scored = plan.activities.filter((a) => a.status === 'active' && a.skill !== 'alphabetSeq').map((a) => {
    const d = daysSince(a.lastDoneAt, now);
    const stale = d == null ? 56 : Math.min(d, 7) * 8;
    const doneNow = dayKey(a.lastDoneAt) === today ? -200 : 0;
    return { a, s: a.priority + stale + doneNow - (learningLetters && AFTER_LETTERS.includes(a.skill) ? 100 : 0) };
  }).sort((x, y) => y.s - x.s);
  const picks = [];
  const doneDomains = new Set(logs.filter((l) => dayKey(l.completedAt) === today).map((l) => l.domain));
  for (const { a } of scored) {
    if (picks.length >= n) break;
    if (!picks.length || (a.domain !== picks[0].domain && !doneDomains.has(a.domain))) picks.push(a);
  }
  for (const { a } of scored) { if (picks.length >= n) break; if (!picks.includes(a)) picks.push(a); }
  return { picks, doneToday };
}

function topUp(plan, scores) {
  const have = new Set(plan.activities.map((a) => a.id));
  const active = plan.activities.filter((a) => a.status === 'active');
  const need = Math.max(0, 6 - active.length);
  const sk = scores?.skills || {};
  const cands = LIBRARY.filter((a) => !have.has(a.id) && a.level === 1)
    .map((a) => ({ a, v: sk[a.skill] ?? 50 })).sort((x, y) => x.v - y.v);
  const covered = new Set(active.map((a) => a.domain));
  const out = [];
  for (const d of DOMAIN_ORDER) {
    if (out.length >= need) break;
    if (!covered.has(d)) { const c = cands.find((x) => x.a.domain === d && !out.some((o) => o.id === x.a.id)); if (c) out.push(entry({ ...c.a, priority: 100 - c.v })); }
  }
  for (const c of cands) { if (out.length >= need) break; if (!out.some((o) => o.id === c.a.id)) out.push(entry({ ...c.a, priority: 100 - c.v })); }
  return { ...plan, activities: [...plan.activities, ...out] };
}

export function applyPracticeResult(plan, activityId, rating, scores) {
  if (!plan) return plan;
  const now = new Date().toISOString();
  let next = { ...plan, activities: plan.activities.map((a) => ({ ...a })) };
  const a = next.activities.find((x) => x.id === activityId);
  if (!a) return next;
  a.doneCount += 1; a.lastDoneAt = now;
  if (rating === 'easy') {
    a.easyStreak += 1; a.hintBoost = false;
    if (a.easyStreak >= 2) {
      a.status = 'mastered';
      next.masteredSkills = [...new Set([...(next.masteredSkills || []), a.skill])];
      const nxt = a.nextId && getActivity(a.nextId);
      if (nxt && !next.activities.some((x) => x.id === nxt.id)) next.activities.push(entry({ ...nxt, priority: Math.max(a.priority, 40) }));
    }
  } else if (rating === 'hard') { a.easyStreak = 0; a.hintBoost = true; a.priority = Math.min(100, a.priority + 6); }
  else { a.easyStreak = 0; }
  return topUp(next, scores);
}

export const levelUpAvailable = (a) => !!(a.nextId && getActivity(a.nextId));
export const skillActivities = activitiesForSkill;
