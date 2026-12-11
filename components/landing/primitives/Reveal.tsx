'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds of entrance delay (use for staggering siblings). */
  delay?: number;
  /** Vertical offset the element travels in from. */
  y?: number;
  /** Play once when scrolled into view (default) vs. every time. */
  once?: boolean;
  /**
   * Add a soft blur-in. Keep it for text; turn it off for large blocks (cards,
   * media, grids): animating `filter` on big surfaces repaints every frame and
   * is the main source of scroll jank.
   */
  blur?: boolean;
}

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/**
 * Subtle translate (+ optional blur) scroll reveal. Instant when the user
 * prefers reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 14,
  once = true,
  blur = true,
}: RevealProps) {
  const reduce = useReducedMotion();

  // Always render the same markup on server and client (branching on the
  // media query here caused a hydration mismatch); reduced motion just
  // makes the reveal instant.
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, ...(blur && { filter: 'blur(4px)' }) }}
      whileInView={{ opacity: 1, y: 0, ...(blur && { filter: 'blur(0px)' }) }}
      viewport={{ once, amount: 0.15, margin: '0px 0px -60px 0px' }}
      transition={reduce ? { duration: 0 } : { duration: 0.7, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}
