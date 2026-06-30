import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Generic block reveal: blur + translateY + opacity, triggered on scroll.
 * Use for paragraphs, labels, and any element that isn't character-split.
 */
export default function Reveal({
  children,
  as: Tag = 'div',
  className = '',
  y = 40,
  blur = 20,
  duration = 1.4,
  delay = 0,
  start = 'top 88%',
  once = true,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      gsap.set(el, { opacity: 1, filter: 'blur(0px)', y: 0 });
      return;
    }

    gsap.set(el, { opacity: 0, filter: `blur(${blur}px)`, y });

    const tween = gsap.to(el, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      duration,
      delay,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start, once },
    });

    return () => {
      tween.scrollTrigger && tween.scrollTrigger.kill();
      tween.kill();
    };
  }, [y, blur, duration, delay, start, once]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}