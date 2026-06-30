import { useEffect, useRef, useState } from 'react';
import { useMotionStore } from '@/store/useMotionStore';

/**
 * Custom cursor with difference blend-mode inversion.
 * A small dot tracks the hardware cursor near-instantly; a larger ring
 * lags behind with inertia. On hover over [data-cursor] elements the
 * ring expands and labels itself. Disabled on coarse pointers.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const labelRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const cursorState = useMotionStore((s) => s.cursorState);
  const setCursorState = useMotionStore((s) => s.setCursorState);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    setEnabled(true);

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx, ry = my;
    let raf;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    const onOver = (e) => {
      const t = e.target.closest('[data-cursor]');
      if (t) setCursorState(t.dataset.cursor || 'hover');
      else setCursorState('default');
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseover', onOver, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseover', onOver);
      cancelAnimationFrame(raf);
    };
  }, [setCursorState]);

  if (!enabled) return null;

  const isHover = cursorState !== 'default';
  const ringSize = isHover ? 84 : 36;
  const dotSize = isHover ? 0 : 6;

  return (
    <div className="cursor-none-fine fixed inset-0 z-[70] pointer-events-none" aria-hidden="true">
      <div
        ref={ringRef}
        className="fixed top-0 left-0 rounded-full border border-primary/70 transition-[width,height,background-color,opacity] duration-300 ease-out"
        style={{
          width: ringSize,
          height: ringSize,
          mixBlendMode: 'difference',
          backgroundColor: isHover ? 'hsl(var(--primary) / 0.12)' : 'transparent',
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 rounded-full bg-primary transition-[width,height,opacity] duration-200"
        style={{ width: dotSize, height: dotSize, mixBlendMode: 'difference' }}
      />
      <div
        ref={labelRef}
        className="fixed top-0 left-0 font-mono text-[10px] uppercase tracking-wide-mono text-primary pointer-events-none opacity-0"
      >
        {cursorState === 'view' ? 'View' : ''}
      </div>
    </div>
  );
}