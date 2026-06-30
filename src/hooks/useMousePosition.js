import { useEffect, useRef } from 'react';

/**
 * Tracks the hardware cursor and writes a damped (lerped) normalized
 * position into a ref and a Zustand store. All parallax / magnetic
 * systems read from here so motion stays in lockstep with inertia.
 *
 * Returns a ref holding { x, y } in -1..1 space that updates every rAF.
 */
export function useMousePosition() {
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    let raf;
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      target.current = { x: nx, y: ny };
    };

    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.08;
      current.current.y += (target.current.y - current.current.y) * 0.08;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return current;
}