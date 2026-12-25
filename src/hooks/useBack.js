import { useEffect, useRef, useState } from 'react';

// Phone back button: goes one step back inside the app instead of closing it.
//
// Browsers only honour history entries that were added by a real tap, so every tap tops up a small
// buffer of spare entries (up to MAX). Each back press uses one up and runs the top handler.
const MAX = 6;
const handlers = []; // { fn, level, id } – highest level (then newest) wins
const rootSubs = new Set();
let seq = 0;
let silent = false;
let installed = false;
const depth = () => window.history.state?.backGuard || 0;

function install() {
  if (installed) return;
  installed = true;
  let last = depth();
  document.addEventListener('click', () => {
    if (depth() < MAX) { window.history.pushState({ backGuard: depth() + 1 }, ''); last = depth(); }
  }, true);
  window.addEventListener('popstate', () => {
    const now = depth(); const forward = now > last; last = now;
    if (silent) { silent = false; return; }
    if (forward) return;
    const top = [...handlers].sort((a, b) => b.level - a.level || b.id - a.id)[0];
    if (top) { top.fn.current(); return; }
    // Home screen: say so once, and drop the spare entries so that only a second press leaves.
    rootSubs.forEach((f) => f());
    if (now > 0) { silent = true; window.history.go(-now); }
  });
}

// level: 1 tab, 2 screen, 3 step inside a screen, 5 dialog
export function useBack(active, fn, level = 2) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return undefined;
    const h = { fn: ref, level, id: (seq += 1) };
    handlers.push(h);
    return () => { handlers.splice(handlers.indexOf(h), 1); };
  }, [active, level]);
}

// Installs the listener once and reports a back press on the home screen (true for 2.5 seconds).
export function useBackAtHome() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    install();
    let t;
    const f = () => { setShow(true); clearTimeout(t); t = setTimeout(() => setShow(false), 2500); };
    rootSubs.add(f);
    return () => { rootSubs.delete(f); clearTimeout(t); };
  }, []);
  return show;
}
