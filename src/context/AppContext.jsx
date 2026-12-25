import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as db from '../utils/storageDB.js';
import { computeScores, aggregateTags, buildLocalReport, selectActivities } from '../utils/analysis.js';
import { buildPlan, applyPracticeResult } from '../utils/planEngine.js';
import { setPrefs } from '../utils/prefs.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const GATE_MS = 10 * 60 * 1000;
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export function AppProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null, profile: null, runs: [], plan: null, logs: [] });
  const [unlockedUntil, setUnlockedUntil] = useState(0);
  const runsRef = useRef([]);
  const planRef = useRef(null);
  const logsRef = useRef([]);

  const load = useCallback(async () => {
    try {
      const [profile, runs, plan, logs] = await Promise.all([db.getProfile(), db.getRuns(), db.getPlan(), db.getLogs()]);
      runsRef.current = runs; planRef.current = plan; logsRef.current = logs;
      setState({ loading: false, error: null, profile, runs, plan, logs });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: 'לא ניתן לגשת לאחסון המכשיר. ייתכן שהדפדפן במצב גלישה פרטית.' }));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const commitRuns = (runs) => { runsRef.current = runs; setState((s) => ({ ...s, runs })); };

  const saveProfile = useCallback(async (profile) => {
    await db.saveProfile(profile);
    setState((s) => ({ ...s, profile }));
  }, []);

  const patchRun = useCallback((id, fn) => {
    const runs = runsRef.current.map((r) => (r.id === id ? fn(r) : r));
    commitRuns(runs);
    const run = runs.find((r) => r.id === id);
    if (run) db.saveRun(run).catch(() => {});
  }, []);

  const startRun = useCallback(async () => {
    const runs = runsRef.current;
    const lastDone = [...runs].reverse().find((r) => r.status === 'completed');
    const version = lastDone ? (lastDone.itemSetVersion === 'A' ? 'B' : 'A') : 'A';
    const run = {
      id: uid('run'), runNumber: runs.length + 1, itemSetVersion: version, status: 'in_progress',
      startedAt: new Date().toISOString(), completedAt: null, cursor: { taskIndex: 0, itemIndex: 0 },
      taskResults: {}, behavioralTags: [], parentQuestionnaire: {}, paperStationPhotos: {}, aiReport: null, localReport: null, scores: null,
    };
    commitRuns([...runs, run]);
    await db.saveRun(run);
    return run;
  }, []);

  const adoptPlan = useCallback(async (report, run) => {
    const old = planRef.current;
    const plan = buildPlan(report, run);
    if (old) plan.activities = plan.activities.map((a) => { const o = old.activities.find((x) => x.id === a.id); return o ? { ...a, lastDoneAt: o.lastDoneAt, doneCount: o.doneCount } : a; });
    planRef.current = plan;
    setState((s) => ({ ...s, plan }));
    await db.savePlan(plan);
  }, []);

  const finishRun = useCallback(async (id) => {
    const runs = runsRef.current;
    const run = runs.find((r) => r.id === id);
    if (!run) return null;
    const prev = [...runs].filter((r) => r.status === 'completed' && r.id !== id).pop() || null;
    const done = { ...run, status: 'completed', completedAt: new Date().toISOString() };
    done.scores = computeScores(done);
    done.behavioralTags = Object.entries(aggregateTags(done)).map(([tag, count]) => ({ tag, count }));
    done.localReport = buildLocalReport({ run: done, prevRun: prev, profile: state.profile });
    commitRuns(runs.map((r) => (r.id === id ? done : r)));
    await db.saveRun(done);
    await adoptPlan(done.localReport, done);
    return done;
  }, [state.profile, adoptPlan]);

  const attachAiReport = useCallback(async (id, report) => {
    patchRun(id, (r) => ({ ...r, aiReport: report }));
    const run = runsRef.current.find((r) => r.id === id);
    if (run) await adoptPlan(report, run);
  }, [patchRun, adoptPlan]);

  const adoptReportPlan = useCallback(async (id) => {
    const run = runsRef.current.find((r) => r.id === id);
    if (run) await adoptPlan(run.aiReport || run.localReport, run);
  }, [adoptPlan]);

  const createStarterPlan = useCallback(async () => {
    const acts = selectActivities({ skills: {}, domains: {} });
    const plan = buildPlan({ source: 'local', personalizedActivities: acts }, { id: 'starter' });
    planRef.current = plan;
    setState((s) => ({ ...s, plan }));
    await db.savePlan(plan);
  }, []);

  const addPracticeLog = useCallback(async ({ activity, rating, photo }) => {
    const log = {
      id: uid('log'), activityId: activity.id, title: activity.title, skill: activity.skill, domain: activity.domain,
      completedAt: new Date().toISOString(), rating, photo: photo || null,
    };
    logsRef.current = [...logsRef.current, log];
    const lastScores = [...runsRef.current].reverse().find((r) => r.scores)?.scores;
    const plan = applyPracticeResult(planRef.current, activity.id, rating, lastScores);
    planRef.current = plan;
    setState((s) => ({ ...s, logs: logsRef.current, plan }));
    await db.addLog(log);
    if (plan) await db.savePlan(plan);
    return log;
  }, []);

  const discardRun = useCallback(async (id) => {
    commitRuns(runsRef.current.filter((r) => r.id !== id));
    await db.deleteRun(id);
  }, []);

  const resetAll = useCallback(async () => {
    await db.clearAll();
    setPrefs({ lastBackupAt: '', letters: {} });
    runsRef.current = []; planRef.current = null; logsRef.current = [];
    setState({ loading: false, error: null, profile: null, runs: [], plan: null, logs: [] });
    setUnlockedUntil(0);
  }, []);

  const stars = useMemo(() => state.runs.reduce((n, r) => n + Object.values(r.taskResults || {}).filter((x) => x.done && !x.skipped).length, 0) + state.logs.length, [state.runs, state.logs]);

  const value = useMemo(() => ({
    ...state, stars, reload: load, saveProfile, patchRun, startRun, finishRun, attachAiReport, adoptReportPlan, createStarterPlan, addPracticeLog, resetAll, discardRun,
    parentUnlocked: () => Date.now() < unlockedUntil,
    unlockParent: () => setUnlockedUntil(Date.now() + GATE_MS),
    lockParent: () => setUnlockedUntil(0),
    gateOpen: Date.now() < unlockedUntil,
  }), [state, stars, unlockedUntil, load, saveProfile, patchRun, startRun, finishRun, attachAiReport, adoptReportPlan, createStarterPlan, addPracticeLog, resetAll, discardRun]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
