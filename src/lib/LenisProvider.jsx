import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionStore } from '@/store/useMotionStore';

gsap.registerPlugin(ScrollTrigger);

/**
 * Wraps the app. Initialises Lenis smooth scrolling, wires it into the
 * GSAP ScrollTrigger ticker so every reveal/parallax is driven by the
 * same physical momentum, and exposes scroll progress to the 3D layer.
 *
 * Honors prefers-reduced-motion by disabling smoothing.
 */
export default function LenisProvider({ children }) {
  const lenisRef = useRef(null);
  const setScrollProgress = useMotionStore((s) => s.setScrollProgress);
  const setReducedMotion = useMotionStore((s) => s.setReducedMotion);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReducedMotion(reduce);

    if (reduce) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ scroll, limit }) => {
      ScrollTrigger.update();
      setScrollProgress(limit > 0 ? scroll / limit : 0);
    });

    // drive Lenis from GSAP's ticker for perfect sync with ScrollTrigger
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // intercept in-page anchor links → route through Lenis for cinematic scroll
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      if (!id) return;
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -40, duration: 1.6 });
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      gsap.ticker.remove(lenis.raf);
      lenis.destroy();
    };
  }, [setScrollProgress, setReducedMotion]);

  return <>{children}</>;
}