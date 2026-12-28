import { useEffect } from 'react';

// For boards the child draws on: the browser must not use the finger for scrolling, otherwise a phone takes the touch
// away after the first millimetre. The element also needs style={{ touchAction: 'none' }}.
export function useOwnTouches(ref) {
  useEffect(() => {
    const el = ref.current; const keep = (e) => { if (e.cancelable) e.preventDefault(); };
    const kinds = ['touchstart', 'touchmove'];
    kinds.forEach((k) => el.addEventListener(k, keep, { passive: false }));
    return () => kinds.forEach((k) => el.removeEventListener(k, keep));
  }, [ref]);
}
