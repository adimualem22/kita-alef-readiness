import { useRef, useState } from 'react';
import { useOwnTouches } from '../../hooks/useOwnTouches.js';

// Dragging a thing with a finger. `field` is the area that keeps the finger from scrolling. onDrop(id, x, y) gets the
// point where the middle of the thing was let go; onTap(id) is a touch without a move.
export function useDrag({ locked, onDrop, onTap }) {
  const [drag, setDrag] = useState(null); // { id, dx, dy }
  const from = useRef(null); const field = useRef(null);
  useOwnTouches(field);
  const down = (e, id) => {
    if (locked || from.current) return;
    e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    from.current = { id, x: e.clientX, y: e.clientY, pid: e.pointerId, box: e.currentTarget.getBoundingClientRect() }; setDrag({ id, dx: 0, dy: 0 });
  };
  const move = (e) => { const f = from.current; if (f?.pid === e.pointerId) setDrag({ id: f.id, dx: e.clientX - f.x, dy: e.clientY - f.y }); };
  const up = (e) => {
    const f = from.current; if (f?.pid !== e.pointerId) return;
    from.current = null; setDrag(null);
    if (e.type === 'pointercancel') return;
    const dx = e.clientX - f.x; const dy = e.clientY - f.y;
    if (Math.hypot(dx, dy) < 12) onTap(f.id); else onDrop(f.id, f.box.left + f.box.width / 2 + dx, f.box.top + f.box.height / 2 + dy);
  };
  // What a draggable element needs, and how it moves.
  const bind = (id) => ({ onPointerDown: (e) => down(e, id), onPointerMove: move, onPointerUp: up, onPointerCancel: up, style: { touchAction: 'none', transform: drag?.id === id ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.1)` : 'none' } });
  return { drag, field, bind, reset: () => { from.current = null; setDrag(null); } };
}
// How far a point is outside a box (0 or less is inside).
export const outside = (box, x, y) => Math.max(Math.abs(x - box.left - box.width / 2) - box.width / 2, Math.abs(y - box.top - box.height / 2) - box.height / 2);
