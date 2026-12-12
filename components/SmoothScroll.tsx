'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let instance: Lenis | null = null;
// Set by back/forward so the browser's own scroll restoration is kept.
let isHistoryNavigation = false;

/** Pause/resume inertial scrolling, e.g. while a modal or mobile menu is open. */
export function setScrollLocked(locked: boolean) {
  if (locked) instance?.stop();
  else instance?.start();
}

// easeOutExpo: fast departure, long soft landing — reads as "glide to section".
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

/** Honors the target's CSS `scroll-margin-top` (e.g. blog headings use scroll-mt-28). */
function targetOffset(el: HTMLElement) {
  return -(parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
}

/**
 * Site-wide inertial smooth scrolling (Lenis) plus smooth, offset-aware jumps
 * for same-page anchor links like `#work` or `/#work`. Disabled automatically
 * for users who prefer reduced motion; native scrolling is used instead.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);

  // New page (e.g. opening a blog post): start at the top. Lenis outlives
  // client navigations, so without this its stale target/momentum from the
  // previous page drags the new one back down. Back/forward keeps its position.
  useEffect(() => {
    // First load: leave reload/deep-link scroll restoration to the browser.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isHistoryNavigation) {
      isHistoryNavigation = false;
      return;
    }
    if (window.location.hash) return;
    if (instance) {
      instance.resize();
      instance.scrollTo(0, { immediate: true, force: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      isHistoryNavigation = true;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, wheelMultiplier: 1 });
    instance = lenis;

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const link = (event.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank') return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;

      const id = decodeURIComponent(url.hash.slice(1));
      const el = id === 'top' ? document.body : document.getElementById(id);
      if (!el) return;

      event.preventDefault();
      // An anchor click (e.g. from the mobile menu) wins over a scroll lock.
      // start() must run before scrollTo: it resets any in-flight animation.
      lenis.start();
      // Distance-aware duration so short hops don't crawl and long jumps don't snap.
      const targetY = id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY;
      const distance = Math.abs(targetY - window.scrollY);
      const duration = Math.min(1.6, Math.max(0.8, distance / 2400));
      lenis.scrollTo(id === 'top' ? 0 : el, {
        offset: id === 'top' ? 0 : targetOffset(el),
        duration,
        easing: easeOutExpo,
      });
      if (window.location.hash !== url.hash) window.history.pushState(null, '', url.hash);
    };

    // Capture phase so this runs before next/link's handler, which then sees
    // defaultPrevented and skips its own (non-smooth) hash navigation.
    document.addEventListener('click', onClick, true);

    // Arriving from another page with a hash (e.g. /project-details → /#work):
    // re-align once layout has settled so the section clears the navbar.
    if (window.location.hash) {
      const el = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (el) requestAnimationFrame(() => lenis.scrollTo(el, { offset: targetOffset(el), immediate: true }));
    }

    return () => {
      document.removeEventListener('click', onClick, true);
      lenis.destroy();
      instance = null;
    };
  }, []);

  return null;
}
