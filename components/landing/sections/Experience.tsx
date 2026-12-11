'use client';

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { YEARS, experience } from '@/components/landing/data';
import { parseTextWithBold } from '@/utils/parseTextWithBold';
import { SectionHeading } from '@/components/landing/primitives/SectionHeading';
import { EASE_OUT } from '@/components/landing/primitives/Reveal';

/** Tracks an element's rendered height so the wrapper can animate between panels. */
function useHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number | 'auto'>('auto');
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, height] as const;
}

export function Experience() {
  const [activeId, setActiveId] = useState(experience[0].id);
  const active = experience.find((e) => e.id === activeId) ?? experience[0];
  const reduce = useReducedMotion();
  const [panelRef, panelHeight] = useHeight<HTMLDivElement>();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // WAI-ARIA tabs: arrows / Home / End move focus and selection together.
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = experience.findIndex((x) => x.id === activeId);
    const last = experience.length - 1;
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (i === last ? 0 : i + 1)
      : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActiveId(experience[next].id);
    tabRefs.current[next]?.focus();
    tabRefs.current[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  return (
    <section id="experience" className="relative mx-auto max-w-6xl px-6 py-24 md:py-32">
      <SectionHeading
        eyebrow="Experience"
        title="Where I've built"
        description={`${YEARS}+ years across media infrastructure, service marketplaces, AI edtech at scale and full-stack product work.`}
      />

      <div className="mt-14 grid grid-cols-1 gap-4 lg:grid-cols-[300px_1fr] lg:gap-10">
        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Companies"
          onKeyDown={onTabKey}
          className="-mx-6 flex snap-x scroll-px-6 gap-2 overflow-x-auto px-6 pb-2 [mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-40px),transparent)] [scrollbar-width:none] lg:mx-0 lg:snap-none lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0 lg:[mask-image:none] [&::-webkit-scrollbar]:hidden"
        >
          {experience.map((e, idx) => {
            const selected = e.id === activeId;
            return (
              <button
                key={e.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`exp-tab-${e.id}`}
                role="tab"
                aria-selected={selected}
                aria-controls="exp-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActiveId(e.id)}
                className={cn(
                  'group relative isolate flex shrink-0 snap-start items-center gap-3 rounded-xl px-4 py-3.5 text-left outline-none transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-white/40 lg:shrink',
                  selected ? '' : 'text-white/45 hover:bg-white/[0.02] hover:text-white/70',
                )}
              >
                {selected && (
                  <motion.span
                    layoutId="exp-tab-active"
                    aria-hidden
                    className="absolute inset-0 -z-10 rounded-xl border border-white/12 bg-white/[0.05]"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 36 }}
                  />
                )}
                <span
                  className={cn('h-2 w-2 shrink-0 rounded-full transition-[opacity,transform] duration-300', selected ? 'scale-125' : '', selected ? 'opacity-100' : 'opacity-30')}
                  style={{ backgroundColor: e.color }}
                  aria-hidden
                />
                <span className="flex flex-col">
                  <span className={cn('text-sm font-medium tracking-tight', selected ? 'text-white' : '')}>
                    {e.company}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-white/35">
                    {e.duration.split('–')[0].trim()}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Panel: the card itself stays put and smoothly resizes; only its
            content crossfades, so switching tabs never makes the page jump. */}
        <motion.div
          id="exp-panel"
          role="tabpanel"
          aria-labelledby={`exp-tab-${active.id}`}
          animate={{ height: panelHeight }}
          transition={reduce ? { duration: 0 } : { duration: 0.4, ease: EASE_OUT }}
          className="card-lit relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.015]"
        >
          <div ref={panelRef}>
          <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: reduce ? 0 : 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35, delay: 0.08, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }}
            className="p-6 md:p-8"
          >
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <h3 className="font-display text-xl font-semibold tracking-tight text-white md:text-2xl">
                {active.title}
              </h3>
              <span className="text-white/30">/</span>
              <span className="font-display text-xl font-medium tracking-tight text-white/70 md:text-2xl">
                {active.company}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-xs text-white/40">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" /> {active.duration}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {active.location}
              </span>
            </div>

            <div className="my-6 h-px w-full bg-gradient-to-r from-white/15 via-white/5 to-transparent" />

            <ul className="space-y-3.5">
              {active.details.map((detail, i) => {
                const nested = detail.startsWith('  - ');
                const content = nested ? detail.slice(4) : detail;
                return (
                  <li key={i} className={cn('flex items-start gap-3', nested && 'ml-6')}>
                    <span
                      className={cn('mt-2 shrink-0 rounded-full bg-white/40', nested ? 'h-1 w-1' : 'h-1.5 w-1.5')}
                      aria-hidden
                    />
                    <p className="text-[15px] leading-relaxed text-white/60">
                      {parseTextWithBold(content)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </motion.div>
          </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
