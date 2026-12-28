// Compact run summaries used by both the Gemini request and the "copy to chat" export.
import { getAssessmentTasks, LESSONS, SKILLS, RATINGS, DOMAINS, DOMAIN_ORDER, MOTOR_OBSERVATION, SCALE } from '../data/assessmentData.js';
import { computeScores, aggregateTags, getCohort } from './analysis.js';
import { LIBRARY } from '../data/activityLibrary.js';

const ratingLabel = (id) => RATINGS.find((r) => r.id === id)?.label || 'לא דורג';

export function compactRun(run) {
  const tasks = getAssessmentTasks(run.itemSetVersion, run.taskResults).filter((t) => !LESSONS.includes(t.kind)); // lessons are not results
  const scores = run.scores || computeScores(run);
  const q = run.parentQuestionnaire || {};
  const lines = tasks.map((t) => {
    if (t.kind === 'questionnaire') {
      const key = t.id === 'emotionalQ' ? 'emotional' : 'social';
      const ans = q[key] || {};
      const body = t.items.map((it) => `${SKILLS[it.skill].label}: ${SCALE.find((s) => s.value === ans[it.id])?.label || 'לא נענה'}`).join('; ');
      return { task: t.title, domain: t.domain, answers: body, note: ans.note || '' };
    }
    const r = run.taskResults?.[t.id] || {};
    const base = { task: t.title, domain: t.domain, skill: t.skill, status: r.skipped ? 'דולג' : r.done ? 'הושלם' : 'לא בוצע', parentRating: ratingLabel(r.rating), tags: r.tags || [], note: r.note || '' };
    if (t.kind === 'items') base.firstTryCorrectRatio = (r.items || []).filter((i) => i?.auto != null).length ? Number(((r.items || []).filter((i) => i?.auto != null).reduce((s, i) => s + i.auto, 0) / (r.items || []).filter((i) => i?.auto != null).length).toFixed(2)) : null;
    if (t.kind === 'letterBoard') base.letters = r.data?.letters || {};
    if (t.kind === 'observation') {
      const ans = r.data?.answers || {};
      base.observation = [...MOTOR_OBSERVATION.fine, ...MOTOR_OBSERVATION.gross].map((f) => `${f.label}: ${f.options.find((o) => o.v === ans[f.id])?.label || 'לא נבדק'}`);
    }
    return base;
  });
  return {
    runNumber: run.runNumber, itemSet: run.itemSetVersion, completedAt: run.completedAt,
    localScores: scores, behavioralTagCounts: aggregateTags(run), tasks: lines,
    photosAvailable: Object.keys(run.paperStationPhotos || {}),
  };
}

export function practiceBetween(logs, from, to) {
  const rows = logs.filter((l) => l.completedAt > (from || '') && l.completedAt <= (to || '9999'));
  const bySkill = {};
  rows.forEach((l) => { const e = (bySkill[l.skill] ||= { count: 0, easy: 0, mediated: 0, hard: 0 }); e.count += 1; e[l.rating] = (e[l.rating] || 0) + 1; });
  return { totalMissions: rows.length, bySkill };
}

export const LIBRARY_INDEX = LIBRARY.map((a) => `${a.id}|${a.skill}|${a.domain}|${a.title}`).join('\n');
export const SKILL_IDS = Object.keys(SKILLS).join(', ');

export function chatSummary({ run, prevRun, profile, logs }) {
  const cur = compactRun(run);
  const c = getCohort(profile, new Date(run.completedAt || Date.now()));
  const cohort = `${c.label}${c.ageText ? `, גיל ${c.ageText}` : ''}`;
  const parts = [];
  parts.push('אני הורה לילד/ה בגן חובה בישראל. אני מצרף/ת סיכום של מבדק מוכנות לכיתה א׳ (לפי ציפיות משרד החינוך לסוף גן חובה בלבד) ותמונות של דף העבודה (כתיבה, ציור אדם, העתקת צורות, גזירה).');
  parts.push(prevRun ? 'זהו מבדק חוזר – אנא השוו להתקדמות מהמבדק הקודם בכל ארבעת התחומים, ובמיוחד ציינו שיפור חזותי בציורים ובכתיבה.' : 'זהו מבדק ראשון (בסיס).');
  parts.push('אנא כתבו בעברית דוח עם: 1) סיכום לכל תחום (קוגניטיבי, מוטורי, רגשי, חברתי) עם סטטוס ("תואם למצופה בסוף גן חובה" / "בתהליך התפתחות" / "דורש חיזוק") וניתוח; 2) חוזקות ואיך לטפח; 3) מה לחזק בבית במשחק ומה כדאי להתייעץ עליו עם הגננת או איש מקצוע; 4) הערה על חודש הלידה; 5) 8–12 פעילויות קצרות ומשחקיות בכל ארבעת התחומים. זה כלי סינון ביתי בלבד.');
  parts.push(`הקשר גילאי: ${cohort}`);
  parts.push(`מבדק נוכחי (מספר ${run.runNumber}):\n${JSON.stringify(cur, null, 1)}`);
  if (prevRun) {
    parts.push(`מבדק קודם (מספר ${prevRun.runNumber}):\n${JSON.stringify(compactRun(prevRun), null, 1)}`);
    parts.push(`תרגול בין המבדקים:\n${JSON.stringify(practiceBetween(logs || [], prevRun.completedAt, run.completedAt), null, 1)}`);
  }
  return parts.join('\n\n');
}

export const domainsList = DOMAIN_ORDER.map((d) => `${d}=${DOMAINS[d].label}`).join(', ');
