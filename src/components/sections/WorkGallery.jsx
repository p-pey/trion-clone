import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitReveal from '@/components/motion/SplitReveal';
import Reveal from '@/components/motion/Reveal';
import ImageReveal from '@/components/motion/ImageReveal';

gsap.registerPlugin(ScrollTrigger);

const PROJECTS = [
  {
    id: '01',
    title: 'Aether',
    category: 'Brand × Motion',
    year: '2025',
    image: 'https://media.base44.com/images/public/6a438383d382d6d14a24c047/11f3d43f5_generated_image.png',
  },
  {
    id: '02',
    title: 'Monolith',
    category: 'WebGL × Identity',
    year: '2025',
    image: 'https://media.base44.com/images/public/6a438383d382d6d14a24c047/00099ea56_generated_image.png',
  },
  {
    id: '03',
    title: 'Refraction',
    category: 'Product × Film',
    year: '2024',
    image: 'https://media.base44.com/images/public/6a438383d382d6d14a24c047/bd3350c24_generated_image.png',
  },
  {
    id: '04',
    title: 'Chrome',
    category: 'Installation × R&D',
    year: '2024',
    image: 'https://media.base44.com/images/public/6a438383d382d6d14a24c047/3138d2722_generated_image.png',
  },
];

function ProjectCard({ project, index }) {
  const cardRef = useRef(null);

  // 3D tilt + light sweep on hover (desktop only)
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let rx = 0, ry = 0, crx = 0, cry = 0;
    let raf;

    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry = px * 12;
      rx = -py * 12;
    };
    const onLeave = () => { rx = 0; ry = 0; };
    const tick = () => {
      crx += (rx - crx) * 0.1;
      cry += (ry - cry) * 0.1;
      card.style.transform = `perspective(1000px) rotateX(${crx.toFixed(2)}deg) rotateY(${cry.toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };

    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <article
      ref={cardRef}
      data-cursor="view"
      className="group relative h-[60vh] w-[78vw] shrink-0 overflow-hidden rounded-md border border-border/40 bg-card md:h-[72vh] md:w-[42vw] lg:w-[38vw]"
      style={{ willChange: 'transform' }}
    >
      <ImageReveal className="h-full w-full" start="left center" once={false} duration={1.4}>
        <div className="relative h-full w-full">
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          {/* light sweep */}
          <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-[1200ms] ease-out group-hover:translate-x-full" />
          {/* gradient veil */}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
        </div>
      </ImageReveal>

      {/* meta */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 md:p-8">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wide-mono text-primary">{project.id}</span>
          <h3 className="mt-1 font-display text-3xl tracking-ultra text-foreground md:text-4xl">{project.title}</h3>
          <span className="font-mono text-xs uppercase tracking-wide-mono text-muted-foreground">{project.category}</span>
        </div>
        <span className="font-mono text-xs text-muted-foreground">{project.year}</span>
      </div>
    </article>
  );
}

/**
 * Work gallery — a horizontal "tectonic slide". On desktop the section
 * pins and the track translates horizontally as you scroll vertically,
 * with cards overlapping slightly. On mobile it falls back to a vertical
 * stack. Each image is uncovered via clip-path, never faded.
 */
export default function WorkGallery() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const getDistance = () => track.scrollWidth - window.innerWidth + 96;

    const st = gsap.to(track, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${getDistance()}`,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true,
      },
    });

    return () => { st.scrollTrigger && st.scrollTrigger.kill(); st.kill(); };
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative bg-obsidian md:h-screen md:overflow-hidden"
    >
      {/* section heading */}
      <div className="flex items-end justify-between px-6 pt-32 md:px-16 md:pt-0 md:absolute md:top-0 md:left-0 md:z-20 md:pt-10">
        <SplitReveal as="h2" text="Selected Work" className="font-display text-4xl tracking-ultra text-foreground md:text-6xl" start="top 90%" />
        <Reveal as="span" className="hidden font-mono text-xs uppercase tracking-wide-mono text-muted-foreground md:block" start="top 90%">
          2024 — 2025
        </Reveal>
      </div>

      {/* horizontal track */}
      <div
        ref={trackRef}
        className="flex flex-col gap-6 px-6 pb-16 pt-8 md:flex-row md:flex-nowrap md:items-center md:px-16 md:pb-0 md:pt-0 md:h-screen"
      >
        <div className="hidden w-[10vw] shrink-0 md:block" />
        {PROJECTS.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} />
        ))}
        <div className="hidden w-[20vw] shrink-0 items-center md:flex">
          <a href="#contact" data-cursor="hover" className="group flex items-center gap-3">
            <span className="font-mono text-sm uppercase tracking-wide-mono text-muted-foreground transition-colors group-hover:text-foreground">View Archive</span>
            <span className="h-px w-12 bg-muted-foreground transition-all duration-500 group-hover:w-20 group-hover:bg-primary" />
          </a>
        </div>
      </div>
    </section>
  );
}