import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Image uncover via clip-path + scale + brightness.
 * Images never fade — they are uncovered like a curtain lifting,
 * with a subtle slow-zoom and brightness settle.
 */
export default function ImageReveal({ children, className = '', start = 'top 85%', once = true, duration = 1.6 }) {
  const wrapRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      gsap.set(inner, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, filter: 'brightness(1)' });
      return;
    }

    gsap.set(inner, {
      clipPath: 'inset(50% 50% 50% 50%)',
      scale: 1.35,
      filter: 'brightness(0.4)',
    });

    const tl = gsap.timeline({
      scrollTrigger: { trigger: wrap, start, once },
    });

    tl.to(inner, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration,
      ease: 'power4.out',
    }, 0)
    .to(inner, {
      scale: 1.08,
      duration: duration + 0.6,
      ease: 'expo.out',
    }, 0)
    .to(inner, {
      filter: 'brightness(1)',
      duration: duration - 0.2,
      ease: 'power2.out',
    }, 0.1);

    return () => {
      tl.scrollTrigger && tl.scrollTrigger.kill();
      tl.kill();
    };
  }, [start, once, duration]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      <div ref={innerRef} className="relative w-full h-full">
        {children}
      </div>
    </div>
  );
}