import { useEffect, useRef } from 'react';

/**
 * Magnetic attraction hook.
 * Attaches pointer listeners to an element and pulls it toward the cursor
 * with a configurable damping factor, then springs back on leave.
 *
 * @param {object} opts
 * @param {number} opts.strength - max displacement in px (default 24)
 * @param {number} opts.damping   - lerp factor 0..1, lower = heavier (default 0.15)
 * @param {number} opts.resetMs   - return-to-zero duration (default 600)
 * @returns {React.RefObject} attach to the element you want magnetized
 */
export function useMagnetic({ strength = 24, damping = 0.15, resetMs = 600 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let raf;
    let active = false;
    let tx = 0, ty = 0;       // target
    let cx = 0, cy = 0;       // current
    const rect = () => el.getBoundingClientRect();

    const onMove = (e) => {
      const r = rect();
      const mx = e.clientX - (r.left + r.width / 2);
      const my = e.clientY - (r.top + r.height / 2);
      // normalize so edges of element map to ~strength
      tx = (mx / (r.width / 2)) * strength;
      ty = (my / (r.height / 2)) * strength;
      active = true;
    };

    const onLeave = () => {
      active = false;
      tx = 0; ty = 0;
    };

    const tick = () => {
      cx += (tx - cx) * damping;
      cy += (ty - cy) * damping;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05 || active) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [strength, damping, resetMs]);

  return ref;
}