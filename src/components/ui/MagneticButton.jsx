import { useRef, cloneElement } from 'react';
import { useMagnetic } from '@/hooks/useMagnetic';

/**
 * Magnetic button — attracts toward the cursor with inertia, has a
 * sliding label, morphing background, and border glow on hover.
 * Wrap any element; pass `as` to control the tag.
 */
export default function MagneticButton({
  children,
  className = '',
  strength = 20,
  onClick,
  dataCursor = 'hover',
  ...props
}) {
  const outerRef = useMagnetic({ strength: strength * 0.4, damping: 0.12 });
  const innerRef = useMagnetic({ strength, damping: 0.18 });

  return (
    <span
      ref={outerRef}
      className="inline-block"
      data-cursor={dataCursor}
    >
      <span ref={innerRef} className="inline-block" onClick={onClick} {...props}>
        <span
          className={`group relative inline-flex items-center justify-center overflow-hidden rounded-full border border-border/80 px-8 py-4 text-sm font-medium uppercase tracking-wide-mono text-foreground transition-colors duration-300 hover:border-primary/60 ${className}`}
        >
          {/* morphing background sweep */}
          <span className="pointer-events-none absolute inset-0 -z-0 translate-y-full bg-primary/10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:translate-y-0" />
          {/* border glow */}
          <span className="pointer-events-none absolute inset-0 -z-0 rounded-full opacity-0 shadow-[0_0_40px_-6px_hsl(var(--primary)/0.6)] transition-opacity duration-500 group-hover:opacity-100" />
          <span className="relative z-10 flex items-center gap-3">
            {children}
          </span>
        </span>
      </span>
    </span>
  );
}