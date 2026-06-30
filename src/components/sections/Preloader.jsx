import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useMotionStore } from '@/store/useMotionStore';

/**
 * Cinematic preloader. A counter ramps 00→100 while a vertical fill
 * rises, then the whole panel slides up as a curtain with an expo ease,
 * exposing the hero. Triggers the global "preloaded" flag on completion.
 */
export default function Preloader() {
  const rootRef = useRef(null);
  const counterRef = useRef(null);
  const fillRef = useRef(null);
  const wordRef = useRef(null);
  const [done, setDone] = useState(false);
  const setPreloaded = useMotionStore((s) => s.setPreloaded);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setPreloaded(true);
      setDone(true);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setPreloaded(true);
        setDone(true);
      },
    });

    const counter = { v: 0 };
    tl.set(wordRef.current, { opacity: 0, filter: 'blur(20px)', y: 30 })
      .to(wordRef.current, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1, ease: 'power4.out' }, 0.1)
      .to(counter, {
        v: 100,
        duration: 2.4,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (counterRef.current) counterRef.current.textContent = String(Math.round(counter.v)).padStart(3, '0');
          if (fillRef.current) fillRef.current.style.transform = `scaleY(${counter.v / 100})`;
        },
      }, 0.2)
      .to(rootRef.current, {
        yPercent: -100,
        duration: 1.2,
        ease: 'expo.inOut',
      }, '+=0.3')
      .set(rootRef.current, { display: 'none' });

    return () => {
      tl.kill();
    };
  }, [setPreloaded]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[90] flex items-end justify-center bg-obsidian"
    >
      {/* vertical fill line */}
      <div className="absolute left-1/2 top-1/2 h-[1px] w-px -translate-x-1/2 -translate-y-1/2">
        <div
          ref={fillRef}
          className="absolute left-1/2 top-1/2 h-[40vh] w-px origin-top -translate-x-1/2 -translate-y-1/2 bg-primary"
          style={{ transform: 'scaleY(0)' }}
        />
      </div>

      <div className="relative z-10 flex w-full max-w-7xl items-end justify-between px-8 pb-12 md:px-16 md:pb-20">
        <span ref={wordRef} className="font-display text-2xl tracking-ultra text-foreground md:text-4xl">
          OBSIDIAN
        </span>
        <span ref={counterRef} className="font-mono text-sm tabular-nums text-primary">000</span>
      </div>
      <div className="absolute inset-0 vignette pointer-events-none" />
    </div>
  );
}