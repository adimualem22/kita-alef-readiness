// Local scoring + rule engine (works with no API key).
import { getAssessmentTasks, SKILLS, DOMAINS, DOMAIN_ORDER, RATINGS, MOTOR_OBSERVATION } from '../data/assessmentData.js';
import { activitiesForSkill, LIBRARY } from '../data/activityLibrary.js';
import { getPrefs } from './prefs.js';

export const STATUS = { ok: 'תואם למצופה בסוף גן חובה', progress: 'בתהליך התפתחות', needs: 'דורש חיזוק' };
export const statusFor = (score) => (score >= 70 ? STATUS.ok : score >= 45 ? STATUS.progress : STATUS.needs);
export const statusTone = (status) => (status === STATUS.ok ? 'ok' : status === STATUS.progress ? 'mid' : 'low');
const ratingValue = (id) => RATINGS.find((r) => r.id === id)?.value ?? null;
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);

const SAID = { alone: 1, help: 0.5, notyet: 0 };

export function computeScores(run) {
  const tasks = getAssessmentTasks(run.itemSetVersion, run.taskResults);
  const bucket = {};
  const add = (skill, v) => { if (skill && v != null) (bucket[skill] ||= []).push(v); };
  const q = run.parentQuestionnaire || {};
  for (const t of tasks) {
    const r = run.taskResults?.[t.id];
    if (t.kind === 'questionnaire') {
      const ans = q[t.id === 'emotionalQ' ? 'emotional' : 'social'] || {};
      t.items.forEach((it) => { if (ans[it.id]) add(it.skill, (ans[it.id] - 1) / 3); });
      continue;
    }
    if (!r || r.skipped || !r.done) continue;
    if (t.kind === 'learn' && !run.taskResults.letters?.done) { // letter names: what the eggs heard
      add('letterNames', avg(t.letters.map((ch) => SAID[getPrefs().letters?.[ch]?.said]).filter((x) => x != null)));
      continue;
    }
    const rating = ratingValue(r.rating);
    if (t.kind === 'items') {
      const autos = (r.items || []).map((i) => i?.auto).filter((x) => x != null);
      const a = avg(autos);
      add(t.skill, a != null && rating != null ? 0.6 * a + 0.4 * rating : a ?? rating);
    } else if (t.kind === 'letterBoard') {
      const vals = Object.values(r.data?.letters || {}).map((s) => (s === 'known' ? 1 : s === 'partial' ? 0.5 : 0));
      const a = avg(vals);
      add(t.skill, a != null && rating != null ? 0.7 * a + 0.3 * rating : a ?? rating);
    } else if (t.kind === 'observation') {
      const ans = r.data?.answers || {};
      const val = (list) => list.filter((f) => ans[f.id] != null).map((f) => ans[f.id]);
      add('pencilControl', avg(val(MOTOR_OBSERVATION.fine)));
      add('grossMotor', avg(val(MOTOR_OBSERVATION.gross)));
    } else {
      add(t.skill, rating);
    }
  }
  const skills = {};
  Object.entries(bucket).forEach(([k, v]) => { skills[k] = Math.round(avg(v) * 100); });
  const dBucket = {};
  Object.entries(skills).forEach(([k, v]) => (dBucket[SKILLS[k].domain] ||= []).push(v));
  const domains = {};
  Object.entries(dBucket).forEach(([k, v]) => { domains[k] = Math.max(1, Math.round(avg(v))); });
  return { skills, domains };
}

export function aggregateTags(run) {
  const counts = {};
  Object.values(run.taskResults || {}).forEach((r) => (r.tags || []).forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
  return counts;
}

export function getCohort(profile, at = new Date()) {
  const month = Number(profile?.birthMonth);
  const year = Number(profile?.birthYear);
  if (!month || !year) return { young: false, label: 'לא הוגדר חודש לידה', ageText: '' };
  let months = (at.getFullYear() - year) * 12 + (at.getMonth() + 1 - month);
  months = Math.max(0, months);
  const ageText = `${Math.floor(months / 12)} שנים ו־${months % 12} חודשים`;
  const young = month >= 9;
  return { young, month, label: young ? 'מחזור צעיר (נולד/ה בספטמבר–דצמבר)' : 'מחזור בוגר יחסית (נולד/ה בינואר–אוגוסט)', ageText };
}

const NURTURE = {
  cognitive: 'שלבו את התחום במשחק יומיומי קצר (בדרך לגן, בארוחה), ללא מבחנים. שבחו את המאמץ ולא רק את התוצאה.',
  motor: 'המשיכו בפעילויות יצירה וגוף, בלי לתקן. תנו לילד לבחור מה לצייר ולבנות, ושמרו על שמחה.',
  emotional: 'ציינו בקול את הרגעים שבהם הילד התמודד היטב ("ראיתי שחיכית לתור שלך"). דגמו בעצמכם רגיעה.',
  social: 'צרו הזדמנויות למשחק עם חברים או אחים, והעניקו חיזוק על שיתוף פעולה, המתנה ושימוש במילים.',
};

const bySkillScore = (scores) => Object.entries(scores.skills).sort((a, b) => a[1] - b[1]);

export function selectActivities(scores, { min = 8, max = 12 } = {}) {
  const picked = [];
  const used = new Set();
  const addAct = (skill, score) => {
    const list = activitiesForSkill(skill);
    if (!list.length) return false;
    const act = score >= 55 && list[1] ? list[1] : list[0];
    if (used.has(act.id)) return false;
    used.add(act.id);
    picked.push({ ...act, priority: 100 - (score ?? 50) });
    return true;
  };
  const sorted = bySkillScore(scores);
  for (const d of DOMAIN_ORDER) {
    const mine = sorted.filter(([k]) => SKILLS[k].domain === d && scores.skills[k] < 90);
    let n = 0;
    for (const [k, v] of mine) { if (n >= 2) break; if (addAct(k, v)) n += 1; }
    if (n === 0) {
      const fallback = LIBRARY.find((a) => a.domain === d && !used.has(a.id));
      if (fallback) { used.add(fallback.id); picked.push({ ...fallback, priority: 40 }); }
    }
  }
  for (const [k, v] of sorted) { if (picked.length >= max) break; if (v < 90) addAct(k, v); }
  for (const a of LIBRARY) { if (picked.length >= min) break; if (!used.has(a.id) && a.level === 1) { used.add(a.id); picked.push({ ...a, priority: 30 }); } }
  return picked.slice(0, max);
}

function domainText(d, scores, run) {
  const mine = Object.entries(scores.skills).filter(([k]) => SKILLS[k].domain === d).sort((a, b) => b[1] - a[1]);
  if (!mine.length) return 'לא נאספו מספיק נתונים בתחום זה במבדק הנוכחי. מומלץ להשלים את המשימות או השאלון ולהריץ מחדש את הניתוח.';
  const strong = mine.filter(([, v]) => v >= 70).slice(0, 3).map(([k]) => SKILLS[k].label);
  const weak = mine.filter(([, v]) => v < 55).slice(-3).map(([k]) => SKILLS[k].label);
  const parts = [];
  if (strong.length) parts.push(`נצפו חוזקות ב: ${strong.join('، ')}.`);
  if (weak.length) parts.push(`כדאי לחזק את: ${weak.join('، ')}.`);
  if (!strong.length && !weak.length) parts.push('הביצועים בתחום זה נמצאים באזור הביניים ומתאימים להמשך תרגול רגוע.');
  if (d === 'motor' && Object.keys(run.paperStationPhotos || {}).length) parts.push('צילומי דף העבודה נשמרו בתיק העבודות; כדאי להשוות אותם בין מבדקים או לשלוח ל־AI לניתוח חזותי.');
  return parts.join(' ');
}

export function buildLocalReport({ run, prevRun, profile }) {
  const scores = computeScores(run);
  const prev = prevRun?.scores || null;
  const tags = aggregateTags(run);
  const domainSummaries = {};
  DOMAIN_ORDER.forEach((d) => {
    const score = scores.domains[d];
    const entry = {
      status: score == null ? STATUS.progress : statusFor(score),
      indicator: score ?? 50,
      analysis: domainText(d, scores, run),
    };
    if (prev?.domains?.[d] != null && score != null) {
      const diff = score - prev.domains[d];
      entry.changeFromPrevious = diff >= 5 ? `שיפור של ${diff} נקודות לעומת המבדק הקודם.` : diff <= -5 ? `ירידה של ${-diff} נקודות לעומת המבדק הקודם. כדאי לבדוק אם היו נסיבות מיוחדות (עייפות, קושי רגעי).` : 'יציבות יחסית לעומת המבדק הקודם.';
    }
    domainSummaries[d] = entry;
  });
  const sorted = bySkillScore(scores);
  const strengths = sorted.filter(([, v]) => v >= 70).slice(-4).reverse().map(([k]) => ({
    title: SKILLS[k].label, howToNurture: NURTURE[SKILLS[k].domain],
  }));
  const homePlay = sorted.filter(([, v]) => v < 70).slice(0, 5).map(([k, v]) => ({
    skill: k, title: SKILLS[k].label,
    detail: `ציון פנימי ${v}. ${activitiesForSkill(k)[0] ? `מומלץ: "${activitiesForSkill(k)[0].title}" ` : ''}בדקות קצרות ביום, בגובה העיניים ובלי לחץ.`,
  }));
  const sk = scores.skills;
  const phon = ['syllables', 'rhyme', 'openingSound', 'closingSound'].map((k) => sk[k]).filter((x) => x != null);
  const specialist = [];
  if (sk.pencilControl != null && sk.pencilControl < 40) specialist.push({ who: 'ריפוי בעיסוק', reason: 'אחיזת העיפרון או השליטה בכלי הכתיבה נצפו כבלתי בשלים. כדאי להתייעץ עם הגננת לגבי הפניה להערכה.' });
  if (sk.grossMotor != null && sk.grossMotor < 35) specialist.push({ who: 'ריפוי בעיסוק / פיזיותרפיה', reason: 'התקשות במוטוריקה גסה ויציבה (דילוג, תפיסת כדור, ישיבה).' });
  if ((phon.length && avg(phon) < 35) || (sk.instructions != null && sk.instructions < 30)) specialist.push({ who: 'קלינאית תקשורת', reason: 'קושי עקבי במודעות פונולוגית או בהבנת הוראות בעל־פה.' });
  const distracted = (tags['מוסח'] || 0) + (tags['מתוסכל'] || 0);
  if ((sk.attention != null && sk.attention < 30) || (sk.losing != null && sk.losing < 30) || distracted >= 5) specialist.push({ who: 'פסיכולוג/ית חינוכי/ת או יועצת הגן', reason: 'קשיים בקשב, בוויסות או בהתמודדות עם תסכול שחזרו בכמה מצבים.' });
  if ((sk.rules != null && sk.rules < 30) || (sk.turnTaking != null && sk.turnTaking < 30)) specialist.push({ who: 'גננת / יועצת הגן', reason: 'קושי חברתי עקבי; מומלץ לשוחח על התנהלות הילד בקבוצה.' });
  const c = getCohort(profile, new Date(run.completedAt || Date.now()));
  const note = [
    `${c.label}${c.ageText ? `, גיל ${c.ageText} במועד המבדק` : ''}.`,
    c.young ? 'ילדים שנולדו בספטמבר–דצמבר הם הצעירים במחזור; בשלות בתחומים מסוימים עשויה להגיע מאוחר יותר ולכן נדרשת סבלנות והתקדמות הדרגתית.' : 'ילדים שנולדו בינואר–אוגוסט הם לרוב בוגרים יותר יחסית למחזור.',
    'אם עולה שיקול של דחיית כניסה לכיתה א׳ (בעיקר לילדים צעירים במחזור), מועד הפנייה לוועדות (שפ״ה) הוא בדרך כלל עד 1 במרץ – כדאי לוודא מועדים עדכניים מול הגננת ומשרד החינוך.',
    'הכלי הזה הוא כלי סינון והעשרה ביתי בלבד ואינו מחליף את הגננת, אבחון מקצועי או הערכה רשמית.',
  ].join(' ');
  return {
    source: 'local', generatedAt: new Date().toISOString(), domainSummaries,
    strengthsToPreserve: strengths,
    areasToImprove: { homePlayFocus: homePlay, teacherOrSpecialistCheck: specialist },
    cohortAndTimelineNote: note,
    personalizedActivities: selectActivities(scores),
  };
}

export const domainLabel = (d) => DOMAINS[d]?.label || d;
