// Thin wrapper around the browser's Web Speech recognition (Chrome on Android: webkitSpeechRecognition).
// Hebrew recognition runs on Google's servers in Chrome, so it needs the internet and microphone permission.

const Rec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

export const recognitionSupported = () => !!Rec;

let busy = null; // the recognizer that still holds the microphone: a phone refuses to open a second one

// Starts listening. Callbacks:
//   onOpen()                 – the microphone is really open: only now should the child speak
//   onVoice()                – somebody is speaking, even if no words come out of it
//   onInterim(alternatives)  – partial text while the child is still talking
//   onHeard(alternatives)    – every result, partial or final (for long, continuous speech)
//   onFinal(alternatives)    – the recognizer's final alternatives (array of strings, best first)
//   onError(code)            – 'not-allowed' | 'no-speech' | 'network' | 'audio-capture' | 'unsupported' | ...
//   onEnd()                  – always called last
// Returns { stop } – stop() ends listening and still delivers what was heard.
export function listen({ continuous = false, maxSeconds = 8, onOpen, onVoice, onInterim, onHeard, onFinal, onError, onEnd } = {}) {
  if (!Rec) { onError?.('unsupported'); onEnd?.(); return { stop() {} }; }
  let rec;
  try { rec = new Rec(); } catch { onError?.('unsupported'); onEnd?.(); return { stop() {} }; }
  rec.lang = 'he-IL';
  rec.continuous = continuous;
  rec.interimResults = true;
  rec.maxAlternatives = 5;

  let finals = [];      // final alternatives per result index
  let delivered = false;
  let ended = false;
  let lastInterim = [];
  let started = false;
  let opened = false;
  let timer = 0;
  const open = () => { if (!opened && !ended) { opened = true; onOpen?.(); } };

  // Joins the results into full-text alternatives: best transcript of every result, plus each alternative of the last result.
  const collect = (results) => {
    const best = [];
    const lastAlts = [];
    for (let i = 0; i < results.length; i += 1) {
      best.push(results[i][0]?.transcript || '');
      if (i === results.length - 1) for (let k = 0; k < results[i].length; k += 1) lastAlts.push(results[i][k].transcript);
    }
    const prefix = best.slice(0, -1).join(' ');
    const alts = lastAlts.map((t) => `${prefix} ${t}`.trim());
    // On some Android builds each result repeats the earlier ones, so also offer every single result on its own.
    best.forEach((t) => alts.push(t));
    return [...new Set(alts.filter(Boolean))];
  };

  rec.onaudiostart = open;
  rec.onspeechstart = () => { open(); onVoice?.(); };
  rec.onresult = (e) => {
    open();
    const alts = collect(e.results);
    const allFinal = Array.from(e.results).every((r) => r.isFinal);
    onHeard?.(alts);
    if (allFinal) finals = alts;
    else { lastInterim = alts; onInterim?.(alts); }
  };
  rec.onerror = (e) => { if (e.error !== 'aborted') onError?.(e.error || 'error'); };
  const finish = () => {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    if (busy === rec) busy = null;
    if (!delivered) { delivered = true; const out = finals.length ? finals : lastInterim; if (out.length) onFinal?.(out); }
    onEnd?.();
  };
  rec.onend = finish;
  const begin = () => {
    if (ended) return;
    started = true; busy = rec;
    timer = setTimeout(() => { try { rec.stop(); } catch { finish(); } }, maxSeconds * 1000);
    setTimeout(open, 1200); // some phones never say that the microphone opened
    try { rec.start(); } catch { onError?.('busy'); finish(); }
  };
  // Wait for the previous round to let go of the microphone, but never longer than a second.
  if (busy) {
    const old = busy; const t0 = Date.now();
    try { old.abort?.(); } catch { /* already closed */ }
    const wait = () => { if (ended) return; if (busy === old && Date.now() - t0 < 1000) setTimeout(wait, 50); else begin(); };
    wait();
  } else begin();
  return {
    stop() { if (!started) { finish(); return; } try { rec.stop(); } catch { finish(); } },
  };
}
