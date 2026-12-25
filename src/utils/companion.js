// Tiny event bus so any screen can make the animal companion react (cheer / try / run / say).
const subs = new Set();
export const onCompanion = (fn) => { subs.add(fn); return () => subs.delete(fn); };
export const emitCompanion = (kind, text) => subs.forEach((fn) => fn(kind, text));
