// Direct Gemini client: per-request timeout, model fallback, structured JSON, Hebrew error messages.
import { compactRun, practiceBetween, LIBRARY_INDEX, SKILL_IDS } from './summaryText.js';
import { dataUrlToBase64, resizeDataUrl } from './imageUtils.js';
import { getCohort, STATUS, statusFor } from './analysis.js';
import { SKILLS, DOMAIN_ORDER } from '../data/assessmentData.js';
import { getActivity, activitiesForSkill } from '../data/activityLibrary.js';

const MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];
const TIMEOUT_MS = 45000;
const RETRY_STATUS = new Set([404, 429, 503]);
export const PHOTO_LABELS = { writeName: 'כתיבת שם', writeWords: 'כתיבת מילים', drawPerson: 'ציור אדם', copyShapes: 'העתקת צורות', cutting: 'גזירה' };

const SYSTEM = `אתה יועץ התפתחותי מנוסה בגיל הרך בישראל. נתח מוכנות לכיתה א׳ אך ורק לפי ציפיות משרד החינוך לסוף גן חובה (גילאי 5–6). אל תמציא דרישות של כיתה א׳ (אין קריאה שוטפת, כתיבה שורתית מסודרת או חשבון מופשט).
כתוב הכול בעברית טבעית. אל תאבחן; זהו כלי סינון והעשרה ביתי ואינו מחליף גננת או אבחון מקצועי. הצע הפניה למומחה (ריפוי בעיסוק, קלינאות תקשורת, פסיכולוג חינוכי) רק כשיש סימנים ממשיים.
החזר JSON תקין בלבד, ללא טקסט נוסף.`;

const SCHEMA_TEXT = `מבנה ה־JSON הנדרש (כל המחרוזות בעברית):
{
 "domainSummaries": { "cognitive": {"status": "תואם למצופה בסוף גן חובה" | "בתהליך התפתחות" | "דורש חיזוק", "indicator": מספר 1-100, "analysis": "ניתוח מבוסס ראיות שמפנה למשימות ולתמונות", "changeFromPrevious": "רק במבדק חוזר"}, "motor": {...}, "emotional": {...}, "social": {...} },
 "strengthsToPreserve": [ {"title": "...", "howToNurture": "..."} ],
 "areasToImprove": { "homePlayFocus": [ {"skill": "<skill id>", "title": "...", "detail": "..."} ], "teacherOrSpecialistCheck": [ {"who": "...", "reason": "..."} ] },
 "cohortAndTimelineNote": "הערה על חודש הלידה (כולל חלון הפנייה לשפ״ה עד 1 במרץ אם רלוונטי) + הבהרה שהכלי אינו מחליף גננת או הערכה רשמית",
 "personalizedActivities": [ 8 עד 12 פעילויות, בכל ארבעת התחומים, בדגש על פערים: {"libraryId": "אופציונלי – מזהה מהרשימה", "domain": "cognitive|motor|emotional|social", "skill": "<skill id>", "title": "...", "kind": "game|mission", "minutes": 5, "speechText": "משפט פתיחה לילד עם ניקוד מלא", "parentScript": "...", "steps": ["..."], "game": { "items": [ {"kind":"choice","speechText":"שאלה עם ניקוד","prompt":"...","options":[{"label":"...","emoji":"🐶","speechText":"מילה עם ניקוד","correct":true}, ...]} ] } } ]
}
skill חייב להיות אחד מ: ${SKILL_IDS}.
המשחקים (game) רלוונטיים לפעילויות קוגניטיביות בלבד; אפשר להשמיט game ולהשתמש ב־libraryId מהרשימה הבאה (id|skill|domain|title):
${LIBRARY_INDEX}`;

async function fetchWithTimeout(url, init) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try { return await fetch(url, { ...init, signal: ctl.signal }); } finally { clearTimeout(timer); }
}

export class GeminiError extends Error {}

function friendly(status, timedOut) {
  if (timedOut) return 'הבקשה ל־Gemini ארכה זמן רב מדי. בדקו חיבור לאינטרנט ונסו שוב.';
  if (status === 429) return 'חרגתם ממכסת הבקשות של Gemini כרגע. המתינו מעט ונסו שוב.';
  if (status === 503) return 'שירות Gemini עמוס כרגע. נסו שוב בעוד כמה דקות.';
  if (status === 404) return 'המודל המבוקש אינו זמין כרגע במפתח שלכם.';
  if (status === 400 || status === 401 || status === 403) return 'מפתח ה־API אינו תקין או חסרות לו הרשאות. בדקו אותו באזור ההגדרות.';
  return 'אירעה תקלה בתקשורת עם Gemini. נסו שוב או המשיכו עם הדוח המקומי.';
}

export async function callGemini({ apiKey, parts, onStatus }) {
  let lastStatus = 0; let timedOut = false;
  for (const model of MODELS) {
    onStatus?.(`מנתח עם ${model}…`);
    try {
      const res = await fetchWithTimeout(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: 'user', parts }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
        if (!text) { lastStatus = 503; continue; }
        return { text, model };
      }
      lastStatus = res.status; timedOut = false;
      if (!RETRY_STATUS.has(res.status)) throw new GeminiError(friendly(res.status));
    } catch (e) {
      if (e instanceof GeminiError) throw e;
      if (e?.name === 'AbortError') { timedOut = true; lastStatus = 0; } else { timedOut = false; lastStatus = -1; }
    }
  }
  throw new GeminiError(friendly(lastStatus, timedOut));
}

const parseJson = (t) => {
  const clean = t.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  return JSON.parse(clean);
};

async function photoParts(run, label, width) {
  const out = [];
  for (const [key, ph] of Object.entries(run.paperStationPhotos || {})) {
    const url = width ? await resizeDataUrl(ph.dataUrl, width).catch(() => ph.dataUrl) : ph.dataUrl;
    out.push({ text: `${label}: ${PHOTO_LABELS[key] || key}` });
    out.push({ inlineData: { mimeType: 'image/jpeg', data: dataUrlToBase64(url) } });
  }
  return out;
}

export async function generateAiReport({ apiKey, run, prevRun, profile, logs, localReport, onStatus }) {
  const c = getCohort(profile, new Date(run.completedAt || Date.now()));
  const parts = [{ text: `ילד/ה בגן חובה. הקשר גילאי: ${c.label}${c.ageText ? `, גיל ${c.ageText}` : ''}.\nזהו ${prevRun ? `מבדק חוזר (מספר ${run.runNumber})` : 'מבדק בסיס (מספר 1)'}.\n\nנתוני המבדק הנוכחי:\n${JSON.stringify(compactRun(run))}` }];
  parts.push(...await photoParts(run, 'תמונת דף עבודה (נוכחי)'));
  if (prevRun) {
    parts.push({ text: `\nנתוני המבדק הקודם (מספר ${prevRun.runNumber}):\n${JSON.stringify(compactRun(prevRun))}\n\nתרגול שבוצע בין המבדקים:\n${JSON.stringify(practiceBetween(logs, prevRun.completedAt, run.completedAt))}\n\nהשווה בין כל ארבעת התחומים וציין במפורש שיפור חזותי בציורים ובכתיבה בין התמונות הקודמות לנוכחיות. מלא changeFromPrevious בכל תחום.` });
    parts.push(...await photoParts(prevRun, 'תמונת דף עבודה (קודם)', 512));
  }
  parts.push({ text: `\n${SCHEMA_TEXT}` });
  const { text, model } = await callGemini({ apiKey, parts, onStatus });
  let raw;
  try { raw = parseJson(text); } catch { throw new GeminiError('התשובה מ־Gemini לא הייתה במבנה תקין. נסו שוב.'); }
  return normalizeAiReport(raw, localReport, model, !!prevRun);
}

const str = (v, d = '') => (typeof v === 'string' && v.trim() ? v.trim() : d);
const arr = (v) => (Array.isArray(v) ? v : []);

function validGame(g, baseId) {
  const items = arr(g?.items).filter((it) => it && typeof it.speechText === 'string' && arr(it.options).length >= 2 && arr(it.options).some((o) => o?.correct) && arr(it.options).every((o) => typeof o?.label === 'string'));
  if (!items.length) return null;
  return {
    items: items.map((it, i) => ({
      id: `${baseId}-ai-${i}`, kind: 'choice', speechText: it.speechText, prompt: str(it.prompt, ''), speakOptions: true, optionStyle: 'cards',
      options: it.options.map((o) => ({ label: o.label, emoji: str(o.emoji, ''), speechText: str(o.speechText, ''), correct: !!o.correct })),
    })),
  };
}

function normalizeActivity(a, i) {
  const lib = (a.libraryId && getActivity(a.libraryId)) || (SKILLS[a.skill] && activitiesForSkill(a.skill)[0]) || null;
  const skill = SKILLS[a.skill] ? a.skill : lib?.skill;
  if (!skill) return null;
  const domain = SKILLS[skill].domain;
  const id = lib ? lib.id : `ai-${skill}-${i}`;
  const base = lib || { kind: 'mission', level: 1, icon: '⭐', steps: [] };
  const steps = arr(a.steps).filter((s) => typeof s === 'string' && s.trim());
  const ownGame = domain === 'cognitive' ? validGame(a.game, id) : null;
  const out = {
    ...base, id, domain, skill, title: str(a.title, base.title || SKILLS[skill].label),
    minutes: Number(a.minutes) > 0 && Number(a.minutes) <= 15 ? Number(a.minutes) : base.minutes || 5,
    speechText: str(a.speechText, base.speechText || 'בּוֹאוּ נְשַׂחֵק יַחַד!'),
    parentScript: str(a.parentScript, base.parentScript || ''),
    steps: steps.length ? steps : base.steps || [], aiGenerated: true,
  };
  if (ownGame) { out.kind = 'game'; out.game = ownGame; } else if (!base.game && domain === 'cognitive' && !base.steps?.length) out.kind = 'mission';
  if (domain === 'cognitive' && !out.game && !out.steps.length) return null;
  out.priority = 100 - (Number(a.priority) || 50);
  return out;
}

export function normalizeAiReport(raw, local, model, hasPrev) {
  const ds = {};
  DOMAIN_ORDER.forEach((d) => {
    const r = raw?.domainSummaries?.[d] || {};
    const ind = Math.min(100, Math.max(1, Math.round(Number(r.indicator)))) || local.domainSummaries[d].indicator;
    const status = Object.values(STATUS).includes(r.status) ? r.status : statusFor(ind);
    ds[d] = { status, indicator: ind, analysis: str(r.analysis, local.domainSummaries[d].analysis) };
    if (hasPrev) ds[d].changeFromPrevious = str(r.changeFromPrevious, local.domainSummaries[d].changeFromPrevious || '');
  });
  const acts = [];
  arr(raw?.personalizedActivities).forEach((a, i) => { const n = a && normalizeActivity(a, i); if (n && !acts.some((x) => x.id === n.id)) acts.push(n); });
  const domains = new Set(acts.map((a) => a.domain));
  for (const a of local.personalizedActivities) {
    if (acts.length >= 12) break;
    if ((!domains.has(a.domain) || acts.length < 8) && !acts.some((x) => x.id === a.id)) { acts.push(a); domains.add(a.domain); }
  }
  const imp = raw?.areasToImprove || {};
  return {
    source: 'gemini', model, generatedAt: new Date().toISOString(), domainSummaries: ds,
    strengthsToPreserve: arr(raw?.strengthsToPreserve).filter((s) => s?.title).map((s) => ({ title: str(s.title), howToNurture: str(s.howToNurture) })),
    areasToImprove: {
      homePlayFocus: arr(imp.homePlayFocus).filter((s) => s?.title).map((s) => ({ skill: str(s.skill), title: str(s.title), detail: str(s.detail) })),
      teacherOrSpecialistCheck: arr(imp.teacherOrSpecialistCheck).filter((s) => s?.who).map((s) => ({ who: str(s.who), reason: str(s.reason) })),
    },
    cohortAndTimelineNote: str(raw?.cohortAndTimelineNote, local.cohortAndTimelineNote),
    personalizedActivities: acts.slice(0, 12),
  };
}
