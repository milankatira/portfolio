'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { landingNav, profile } from '@/components/landing/data';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { setScrollLocked } from '@/components/SmoothScroll';
import { EASE_OUT } from '@/components/landing/primitives/Reveal';

const sectionId = (href: string) => href.split('#')[1] ?? '';

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy: highlight the nav item for the section crossing mid-viewport.
  useEffect(() => {
    const els = landingNav
      .map((l) => document.getElementById(sectionId(l.href)))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Lock scroll (native + Lenis) while the mobile sheet is open; Esc closes it.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    setScrollLocked(true);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      setScrollLocked(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Close the sheet if the viewport grows past the mobile breakpoint.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <nav
        aria-label="Primary"
        className={cn(
          'relative z-50 flex w-full max-w-5xl items-center justify-between rounded-full border px-4 py-2.5 backdrop-blur-xl sm:px-5',
          'transition-[background-color,border-color,box-shadow,max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          scrolled || open
            ? 'border-white/10 bg-black-100/70 shadow-[0_8px_40px_-12px_rgba(0,0,0,0.6)] md:max-w-4xl'
            : 'border-transparent bg-black-100/0 shadow-none',
        )}
      >
        <Link
          href="/#top"
          className="group flex items-center gap-2.5 rounded-full pl-1 pr-3 font-display text-sm font-semibold tracking-tight text-white"
        >
          <span className="relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/15">
            <Image
              src={profile.photo}
              alt={profile.name}
              width={64}
              height={64}
              priority
              className="h-full w-full object-cover"
            />
          </span>
          <span className="hidden sm:inline">{profile.name}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {landingNav.map((link) => {
            const isActive = active === sectionId(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'relative rounded-full px-3.5 py-1.5 text-sm outline-none transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-white/40',
                  isActive ? 'text-white' : 'text-white/55 hover:text-white',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/#contact"
            className="group hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-4 py-1.5 text-sm text-white/85 transition-[border-color,color,transform] duration-200 hover:border-white/25 hover:text-white active:scale-[0.97] sm:inline-flex"
          >
            Let&rsquo;s talk
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-white/80 transition-transform active:scale-[0.94] md:hidden"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={open ? 'close' : 'menu'}
                initial={{ opacity: 0, rotate: -45, scale: 0.6 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 45, scale: 0.6 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="flex"
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>

      {/* Mobile sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.05 } }}
            transition={{ duration: 0.3, ease: EASE_OUT }}
            className="fixed inset-0 z-40 flex flex-col bg-black-100/95 px-6 pb-10 pt-24 backdrop-blur-xl md:hidden"
          >
            <motion.nav
              aria-label="Mobile"
              className="flex flex-col gap-1"
              initial="hidden"
              animate="show"
              exit="hidden"
              variants={{
                show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } },
                hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
              }}
            >
              {landingNav.map((link) => (
                <motion.div
                  key={link.href}
                  variants={{
                    hidden: { opacity: 0, y: reduce ? 0 : 12 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active === sectionId(link.href) ? 'true' : undefined}
                    className={cn(
                      'flex items-center justify-between border-b border-white/5 py-4 font-display text-2xl transition-colors hover:text-white',
                      active === sectionId(link.href) ? 'text-white' : 'text-white/60',
                    )}
                  >
                    {link.label}
                    {active === sectionId(link.href) && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white/70" aria-hidden />
                    )}
                  </Link>
                </motion.div>
              ))}
            </motion.nav>
            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : 12 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.45, delay: 0.3, ease: EASE_OUT } }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
            >
              <Link
                href="/#contact"
                onClick={() => setOpen(false)}
                className="mt-8 flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-black-100 transition-transform active:scale-[0.98]"
              >
                Let&rsquo;s talk
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
