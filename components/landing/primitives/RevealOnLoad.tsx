import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RevealOnLoadProps {
  children: ReactNode;
  className?: string;
  /** Seconds of entrance delay (use for staggering siblings). */
  delay?: number;
  /** Vertical offset the element travels in from. */
  y?: number;
}

/**
 * CSS-only entrance for above-the-fold content. `Reveal` server-renders at
 * opacity 0 and waits for JS to show it, which delays the largest paint until
 * hydration; this starts with the first paint instead.
 */
export function RevealOnLoad({ children, className, delay = 0, y = 14 }: RevealOnLoadProps) {
  return (
    <div
      className={cn('reveal-on-load', className)}
      style={{ '--reveal-delay': `${delay}s`, '--reveal-y': `${y}px` } as CSSProperties}
    >
      {children}
    </div>
  );
}
