import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Splits text into characters (preserving spaces) wrapped in inline spans,
 * then reveals them on scroll with blur + translateY + stagger.
 *
 * Motion spec: opacity 0→1, blur 20px→0, translateY 60px→0,
 * duration 1.4–1.8s, ease power4.out, character stagger with
 * expanding word spacing during the reveal.
 */
export default function SplitReveal({
  text,
  as: Tag = 'h2',
  className = '',
  stagger = 0.035,
  duration = 1.5,
  delay = 0,
  start = 'top 85%',
  once = true,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chars = el.querySelectorAll('.reveal-char');
    if (!chars.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      gsap.set(chars, { opacity: 1, filter: 'blur(0px)', y: 0 });
      return;
    }

    gsap.set(chars, { opacity: 0, filter: 'blur(20px)', y: '60px' });

    const tween = gsap.to(chars, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      duration,
      delay,
      stagger,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: el,
        start,
        once,
      },
    });

    return () => {
      tween.scrollTrigger && tween.scrollTrigger.kill();
      tween.kill();
    };
  }, [text, stagger, duration, delay, start, once]);

  const words = text.split(' ');

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="inline-block whitespace-nowrap" aria-hidden="true">
          {word.split('').map((ch, ci) => (
            <span key={ci} className="reveal-char">{ch}</span>
          ))}
          {wi < words.length - 1 && <span className="reveal-char inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}