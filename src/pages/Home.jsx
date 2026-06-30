import { useEffect } from 'react';
import { useMotionStore } from '@/store/useMotionStore';
import { useMousePosition } from '@/hooks/useMousePosition';
import CustomCursor from '@/components/cursor/CustomCursor';
import Preloader from '@/components/sections/Preloader';
import Navbar from '@/components/sections/Navbar';
import Hero from '@/components/sections/Hero';
import WorkGallery from '@/components/sections/WorkGallery';
import DnaLab from '@/components/sections/DnaLab';
import Impact from '@/components/sections/Impact';
import Footer from '@/components/sections/Footer';

/**
 * Home — the single-timeline narrative. Composes every scene and feeds
 * the damped mouse position into the global store so the 3D scenes,
 * particles, and parallax layers all share one inertial source.
 */
export default function Home() {
  const mouse = useMousePosition();
  const setMouse = useMotionStore((s) => s.setMouse);
  const preloaded = useMotionStore((s) => s.preloaded);

  // publish mouse to store (throttled to rAF already by the hook)
  useEffect(() => {
    let raf;
    const tick = () => {
      setMouse(mouse.current.x, mouse.current.y);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mouse, setMouse]);

  // refresh ScrollTrigger once preloader is gone (layout settles)
  useEffect(() => {
    if (preloaded) {
      const t = setTimeout(() => {
        import('gsap/ScrollTrigger').then(({ ScrollTrigger }) => ScrollTrigger.refresh());
      }, 200);
      return () => clearTimeout(t);
    }
  }, [preloaded]);

  return (
    <main className="relative bg-obsidian">
      <CustomCursor />
      <Preloader />

      <Navbar />

      <Hero />
      <WorkGallery />
      <DnaLab />
      <Impact />
      <Footer />

      {/* global film grain */}
      <div className="grain-overlay" aria-hidden="true" />
    </main>
  );
}