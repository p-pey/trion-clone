import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useMotionStore } from '@/store/useMotionStore';
import MagneticLink from '@/components/ui/MagneticLink';

const NAV_ITEMS = [
  { label: 'Work', href: '#work' },
  { label: 'Process', href: '#process' },
  { label: 'Studio', href: '#studio' },
];

/**
 * Floating, blurred navbar. On load the logo + links stagger in with
 * blur+translate. Background opacity/blur increases as you scroll.
 * A menu button opens a full-screen cinematic overlay where links
 * reveal one by one.
 */
export default function Navbar() {
  const navRef = useRef(null);
  const overlayRef = useRef(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const preloaded = useMotionStore((s) => s.preloaded);

  // entrance
  useEffect(() => {
    if (!preloaded) return;
    const items = navRef.current?.querySelectorAll('[data-nav-item]');
    if (!items) return;
    gsap.fromTo(items,
      { opacity: 0, filter: 'blur(20px)', y: -20 },
      { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.2, stagger: 0.12, ease: 'power4.out', delay: 0.2 }
    );
  }, [preloaded]);

  // scroll-driven opacity
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // overlay open/close
  useEffect(() => {
    const ov = overlayRef.current;
    if (!ov) return;
    const links = ov.querySelectorAll('[data-menu-link]');
    if (menuOpen) {
      gsap.set(ov, { display: 'flex' });
      gsap.fromTo(ov, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.inOut' });
      gsap.fromTo(links,
        { opacity: 0, filter: 'blur(20px)', y: 60 },
        { opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.2, stagger: 0.1, ease: 'power4.out', delay: 0.3 }
      );
    } else {
      gsap.to(links, { opacity: 0, filter: 'blur(20px)', y: 30, duration: 0.4, stagger: 0.04, ease: 'power3.in' });
      gsap.to(ov, { clipPath: 'inset(100% 0 0 0)', duration: 0.8, ease: 'expo.inOut', delay: 0.1, onComplete: () => gsap.set(ov, { display: 'none' }) });
    }
  }, [menuOpen]);

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-0 z-[80] flex w-full items-center justify-between px-6 py-5 transition-all duration-500 md:px-12 md:py-6 ${
          scrolled ? 'glass-panel border-b border-border/40 py-3 md:py-4' : ''
        }`}
        style={{ backdropFilter: scrolled ? undefined : 'none' }}
      >
        <a href="#top" data-cursor="hover" data-nav-item className="font-display text-xl tracking-ultra text-foreground">
          OBSIDIAN
        </a>

        <nav className="hidden items-center gap-10 md:flex">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} data-nav-item>
              <MagneticLink>{item.label}</MagneticLink>
            </a>
          ))}
        </nav>

        <button
          data-nav-item
          data-cursor="hover"
          onClick={() => setMenuOpen((v) => !v)}
          className="group flex h-10 w-10 items-center justify-center"
          aria-label="Toggle menu"
        >
          <div className="relative flex h-4 w-6 flex-col justify-between">
            <span className={`h-px w-full bg-foreground transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${menuOpen ? 'translate-y-[7px] rotate-45' : ''}`} />
            <span className={`h-px w-full bg-foreground transition-all duration-300 ${menuOpen ? 'opacity-0' : 'opacity-100'}`} />
            <span className={`h-px w-full bg-foreground transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${menuOpen ? '-translate-y-[7px] -rotate-45' : ''}`} />
          </div>
        </button>
      </header>

      {/* fullscreen overlay menu */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[85] hidden flex-col items-center justify-center bg-obsidian"
        style={{ display: 'none', clipPath: 'inset(0 0 100% 0)' }}
      >
        <div className="absolute inset-0 vignette pointer-events-none" />
        <nav className="relative flex flex-col items-center gap-6">
          {NAV_ITEMS.map((item, i) => (
            <a
              key={item.href}
              href={item.href}
              data-menu-link
              data-cursor="hover"
              onClick={() => setMenuOpen(false)}
              className="font-display text-5xl tracking-ultra text-foreground/80 transition-colors duration-300 hover:text-primary md:text-7xl"
              style={{ opacity: 0 }}
            >
              {String(i + 1).padStart(2, '0')} — {item.label}
            </a>
          ))}
        </nav>
        <span data-menu-link className="absolute bottom-10 font-mono text-xs uppercase tracking-wide-mono text-muted-foreground" style={{ opacity: 0 }}>
          hello@obsidian.studio
        </span>
      </div>
    </>
  );
}