'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type State = 'idle' | 'loading' | 'done';

/** True when a plain click on this link navigates to another page of the site. */
function leavesPage(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href]');
  if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return false;
  const url = new URL(link.href, window.location.href);
  const isFile = /\.\w+$/.test(url.pathname);
  return url.origin === window.location.origin && url.pathname !== window.location.pathname && !isFile;
}

/** Top loading bar for page changes. Styled by `.route-progress` in globals.css. */
export function ProgressBarWrapper() {
  const pathname = usePathname();
  const [state, setState] = useState<State>('idle');

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (leavesPage(event)) setState('loading');
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useEffect(() => {
    setState((current) => (current === 'loading' ? 'done' : current));
  }, [pathname]);

  useEffect(() => {
    if (state === 'idle') return;
    // 'done' resets once it has faded out; 'loading' gives up if nothing happens.
    const timer = setTimeout(() => setState('idle'), state === 'done' ? 500 : 15000);
    return () => clearTimeout(timer);
  }, [state]);

  return <div className="route-progress" data-state={state} aria-hidden />;
}
