import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import HeroScene from '@/components/canvas/HeroScene';
import HeroParticles from '@/components/canvas/HeroParticles';
import { useMotionStore } from '@/store/useMotionStore';

gsap.registerPlugin(ScrollTrigger);

const TITLE_LINES = ['WEIGHTLESS', 'BRUTALISM'];

/**
 * Full-screen cinematic hero. A floating obsidian shard (WebGL) with
 * volumetric lighting and a particle field sits behind oversized
 * typography that reveals character-by-character with blur+translate
 * once the preloader lifts. The whole hero parallaxes away as you
 * scroll, handing off into the work gallery.
 */
export default function Hero() {
  const rootRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const cueRef = useRef(null);
  const preloaded = useMotionStore((s) => s.preloaded);

  useEffect(() => {
    if (!preloaded) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const chars = titleRef.current?.querySelectorAll('.reveal-char');
    if (!chars) return;

    if (reduce) {
      gsap.set(chars, { opacity: 1, filter: 'blur(0px)', y: 0 });
      gsap.set([subRef.current, cueRef.current], { opacity: 1, y: 0 });
      return;
    }

    gsap.set(chars, { opacity: 0, filter: 'blur(24px)', y: '120%' });
    gsap.set([subRef.current, cueRef.current], { opacity: 0, filter: 'blur(10px)', y: 20 });

    const tl = gsap.timeline({ delay: 0.15 });
    tl.to(chars, {
      opacity: 1,
      filter: 'blur(0px)',
      y: '0%',
      duration: 1.6,
      stagger: 0.04,
      ease: 'power4.out',
    })
    .to(subRef.current, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.2, ease: 'power3.out' }, '-=0.8')
    .to(cueRef.current, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1, ease: 'power3.out' }, '-=0.6');

    return () => { tl.kill(); };
  }, [preloaded]);

  // parallax the hero content as you scroll out
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const el = rootRef.current;
    if (!el) return;

    const st = gsap.to(el, {
      yPercent: 18,
      opacity: 0.3,
      filter: 'blur(6px)',
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    });
    return () => { st.scrollTrigger && st.scrollTrigger.kill(); st.kill(); };
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative h-[100svh] w-full overflow-hidden bg-obsidian"
    >
      {/* WebGL shard */}
      <div className="absolute inset-0">
        <HeroScene />
      </div>
      {/* particles */}
      <div className="absolute inset-0">
        <HeroParticles />
      </div>

      {/* vignette + grain handled globally; add radial fade here */}
      <div className="absolute inset-0 vignette pointer-events-none" />

      {/* top hairline label */}
      <div className="absolute left-1/2 top-28 -translate-x-1/2 font-mono text-[10px] uppercase tracking-wide-mono text-muted-foreground/70">
        Cinematic Digital Studio — Est. 2025
      </div>

      {/* title */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <h1 ref={titleRef} className="flex flex-col" aria-label={TITLE_LINES.join(' ')}>
          {TITLE_LINES.map((line, li) => (
            <span key={li} className="flex overflow-hidden justify-center">
              {line.split('').map((ch, ci) => (
                <span key={ci} className="reveal-char inline-block font-display text-[16vw] leading-[0.85] tracking-ultra text-foreground md:text-[12vw]" style={{ opacity: 0, transform: 'translateY(120%)' }} aria-hidden="true">
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p
          ref={subRef}
          className="mt-8 max-w-md text-balance text-sm text-muted-foreground md:text-base"
        >
          We engineer cinematic digital artifacts — where monolithic form
          meets impossible fluid motion. Not a website. A tectonic event.
        </p>
      </div>

      {/* scroll cue */}
      <div
        ref={cueRef}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <span className="font-mono text-[10px] uppercase tracking-wide-mono text-muted-foreground">Scroll</span>
        <span className="relative block h-12 w-px overflow-hidden bg-border">
          <span className="absolute inset-x-0 top-0 h-1/2 w-full bg-primary animate-[scrollcue_2s_ease-in-out_infinite]" style={{ animation: 'scrollcue 2s ease-in-out infinite' }} />
        </span>
      </div>

      <style>{`@keyframes scrollcue { 0% { transform: translateY(-100%); } 50% { transform: translateY(100%); } 100% { transform: translateY(100%); } }`}</style>
    </section>
  );
}