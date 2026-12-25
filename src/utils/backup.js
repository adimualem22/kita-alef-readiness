// Full JSON backup & restore. The Gemini API key is never exported.
import { exportAll, importAll } from './storageDB.js';
import { exportablePrefs, setPrefs } from './prefs.js';

export const SCHEMA_VERSION = 1;
export const todayStamp = () => new Date().toISOString().slice(0, 10);

export async function buildBackup() {
  const data = await exportAll();
  return { schemaVersion: SCHEMA_VERSION, app: 'kita-alef-readiness', exportedAt: new Date().toISOString(), data: { ...data, preferences: exportablePrefs() } };
}

export async function downloadBackup() {
  const backup = await buildBackup();
  const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `kita-alef-backup-${todayStamp()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  setPrefs({ lastBackupAt: backup.exportedAt });
  return backup;
}

export const countPhotos = (runs = [], logs = []) =>
  runs.reduce((n, r) => n + Object.keys(r.paperStationPhotos || {}).length, 0) + logs.filter((l) => l.photo).length;

// Returns { ok, error?, backup?, summary? }
export function validateBackup(text) {
  let obj;
  try { obj = JSON.parse(text); } catch { return { ok: false, error: 'הקובץ אינו קובץ גיבוי תקין (לא ניתן לקרוא אותו).' }; }
  if (!obj || typeof obj !== 'object' || !obj.data || typeof obj.data !== 'object') return { ok: false, error: 'מבנה הקובץ אינו מתאים לגיבוי של האפליקציה.' };
  if (obj.schemaVersion !== SCHEMA_VERSION) return { ok: false, error: `גרסת הגיבוי (${obj.schemaVersion ?? 'לא ידועה'}) אינה נתמכת באפליקציה זו.` };
  const d = obj.data;
  if (!Array.isArray(d.assessmentRuns) || !Array.isArray(d.practiceLogs)) return { ok: false, error: 'הקובץ פגום: חסרים נתוני מבדקים או תרגול.' };
  if (d.assessmentRuns.some((r) => !r || typeof r.id !== 'string' || typeof r.runNumber !== 'number')) return { ok: false, error: 'הקובץ פגום: אחד המבדקים אינו תקין.' };
  if (d.practiceLogs.some((l) => !l || typeof l.id !== 'string' || typeof l.completedAt !== 'string')) return { ok: false, error: 'הקובץ פגום: אחד רישומי התרגול אינו תקין.' };
  return {
    ok: true, backup: obj,
    summary: {
      exportedAt: obj.exportedAt, childName: d.childProfile?.firstName || 'ללא שם',
      runs: d.assessmentRuns.length, photos: countPhotos(d.assessmentRuns, d.practiceLogs), logs: d.practiceLogs.length,
    },
  };
}

export async function restoreBackup(backup) {
  await importAll(backup.data);
  const p = backup.data.preferences || {};
  const patch = {};
  if (typeof p.autoRead === 'boolean') patch.autoRead = p.autoRead;
  if (typeof p.sfx === 'boolean') patch.sfx = p.sfx;
  if (typeof p.voiceURI === 'string') patch.voiceURI = p.voiceURI;
  patch.letters = p.letters && typeof p.letters === 'object' ? p.letters : {}; // belongs to the restored child
  setPrefs({ ...patch, lastBackupAt: backup.exportedAt });
}
