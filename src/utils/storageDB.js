// Thin IndexedDB wrapper. Stores: meta (profile/plan), assessmentRuns, practiceLogs, voiceClips (local only, never exported).
const DB_NAME = 'kita-alef-db';
const DB_VERSION = 2;
let dbPromise = null;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
      if (!db.objectStoreNames.contains('assessmentRuns')) db.createObjectStore('assessmentRuns', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('practiceLogs')) db.createObjectStore('practiceLogs', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('voiceClips')) db.createObjectStore('voiceClips', { keyPath: 'id' });
    };
    req.onsuccess = () => { req.result.onversionchange = () => { req.result.close(); dbPromise = null; }; resolve(req.result); };
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function tx(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    let out;
    Promise.resolve(fn(s)).then((r) => { out = r; }).catch(reject);
    t.oncomplete = () => resolve(out);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}
const wrap = (req) => new Promise((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });

export const getMeta = (key) => tx('meta', 'readonly', (s) => wrap(s.get(key))).then((r) => (r ? r.value : null));
export const setMeta = (key, value) => tx('meta', 'readwrite', (s) => wrap(s.put({ key, value })));
export const getProfile = () => getMeta('childProfile');
export const saveProfile = (p) => setMeta('childProfile', p);
export const getPlan = () => getMeta('adaptivePlan');
export const savePlan = (p) => setMeta('adaptivePlan', p);
export const getRuns = () => tx('assessmentRuns', 'readonly', (s) => wrap(s.getAll())).then((r) => r.sort((a, b) => a.runNumber - b.runNumber));
export const saveRun = (run) => tx('assessmentRuns', 'readwrite', (s) => wrap(s.put(run)));
export const deleteRun = (id) => tx('assessmentRuns', 'readwrite', (s) => wrap(s.delete(id)));
export const getLogs = () => tx('practiceLogs', 'readonly', (s) => wrap(s.getAll())).then((r) => r.sort((a, b) => a.completedAt.localeCompare(b.completedAt)));
export const addLog = (log) => tx('practiceLogs', 'readwrite', (s) => wrap(s.put(log)));

const MAX_CLIPS = 40;
export const getClips = () => tx('voiceClips', 'readonly', (s) => wrap(s.getAll())).then((r) => r.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
export const deleteClip = (id) => tx('voiceClips', 'readwrite', (s) => wrap(s.delete(id)));
export async function addClip(clip) {
  await tx('voiceClips', 'readwrite', (s) => wrap(s.put(clip)));
  const all = await getClips();
  for (const old of all.slice(MAX_CLIPS)) await deleteClip(old.id);
}

export async function exportAll() {
  const [childProfile, adaptivePlan, assessmentRuns, practiceLogs] = await Promise.all([getProfile(), getPlan(), getRuns(), getLogs()]);
  return { childProfile, adaptivePlan, assessmentRuns, practiceLogs };
}

async function clearStore(name) { await tx(name, 'readwrite', (s) => wrap(s.clear())); }
export async function clearAll() {
  await Promise.all(['meta', 'assessmentRuns', 'practiceLogs', 'voiceClips'].map(clearStore));
}

export async function importAll(data) {
  await clearAll();
  if (data.childProfile) await saveProfile(data.childProfile);
  if (data.adaptivePlan) await savePlan(data.adaptivePlan);
  for (const r of data.assessmentRuns || []) await saveRun(r);
  for (const l of data.practiceLogs || []) await addLog(l);
}
