import { useRef } from 'react';
import { useMagnetic } from '@/hooks/useMagnetic';

/**
 * Magnetic link for nav items — lighter attraction, used in the navbar.
 */
export default function MagneticLink({ children, className = '', strength = 12, ...props }) {
  const ref = useMagnetic({ strength, damping: 0.15 });
  return (
    <span ref={ref} className="inline-block" {...props}>
      <span
        className={`group relative inline-block text-sm uppercase tracking-wide-mono text-muted-foreground transition-colors duration-300 hover:text-foreground ${className}`}
        data-cursor="hover"
      >
        <span className="relative z-10">{children}</span>
        <span className="absolute -bottom-1 left-0 h-px w-0 bg-primary transition-[width] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:w-full" />
      </span>
    </span>
  );
}