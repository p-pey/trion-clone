import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotionStore } from '@/store/useMotionStore';

gsap.registerPlugin(ScrollTrigger);

const LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
];

/**
 * Footer — a closing scene. The OBSIDIAN wordmark reveals in a slow
 * blur sweep, links stagger up from below, and a faint top border
 * draws itself across as you arrive.
 */
export default function Footer() {
  const wordRef = useRef(null);
  const rootRef = useRef(null);
  const preloaded = useMotionStore((s) => s.preloaded);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = wordRef.current;
    if (!el) return;

    if (reduce) {
      gsap.set(el, { opacity: 1, filter: 'blur(0px)', y: 0 });
      return;
    }

    gsap.set(el, { opacity: 0, filter: 'blur(30px)', y: 80 });
    const st = gsap.to(el, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      duration: 1.8,
      ease: 'power4.out',
      scrollTrigger: { trigger: rootRef.current, start: 'top 85%', once: true },
    });
    return () => { st.scrollTrigger && st.scrollTrigger.kill(); st.kill(); };
  }, [preloaded]);

  return (
    <footer ref={rootRef} className="relative overflow-hidden bg-obsidian pt-24">
      {/* top hairline that grows */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="mx-auto max-w-7xl px-6 pb-12 md:px-16">
        <div className="flex flex-col justify-between gap-12 py-16 md:flex-row">
          <div className="max-w-xs">
            <span className="font-mono text-xs uppercase tracking-wide-mono text-muted-foreground">— Studio</span>
            <p className="mt-4 text-sm text-muted-foreground">
              A cinematic digital studio practicing Weightless Brutalism.
              Building atmospheres, not pages.
            </p>
          </div>

          <nav className="flex flex-col gap-3">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                data-cursor="hover"
                className="group flex w-fit items-center gap-3 text-sm uppercase tracking-wide-mono text-muted-foreground transition-colors duration-300 hover:text-foreground"
              >
                <span className="h-px w-4 bg-muted-foreground transition-all duration-500 group-hover:w-8 group-hover:bg-primary" />
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs uppercase tracking-wide-mono text-muted-foreground">— Contact</span>
            <a href="mailto:hello@obsidian.studio" data-cursor="hover" className="text-sm text-foreground transition-colors hover:text-primary">
              hello@obsidian.studio
            </a>
            <span className="text-sm text-muted-foreground">Remote — Worldwide</span>
          </div>
        </div>

        {/* giant wordmark */}
        <div className="relative overflow-hidden">
          <h2
            ref={wordRef}
            className="font-display text-[24vw] leading-[0.8] tracking-ultra text-foreground/[0.06] select-none"
          >
            OBSIDIAN
          </h2>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-border py-8 md:flex-row">
          <span className="font-mono text-[10px] uppercase tracking-wide-mono text-muted-foreground">
            © 2025 Obsidian Studio — All Tectonic Shifts Reserved
          </span>
          <a href="#top" data-cursor="hover" className="group flex items-center gap-2 font-mono text-[10px] uppercase tracking-wide-mono text-muted-foreground transition-colors hover:text-foreground">
            Back to top
            <span className="transition-transform duration-500 group-hover:-translate-y-1">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}