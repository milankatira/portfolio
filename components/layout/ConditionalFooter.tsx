'use client';

import { usePathname } from 'next/navigation';
import { Footer } from '@/components/ui/footer-section';
import { landingFontVars } from '@/components/landing/fonts';

/**
 * Site footer for routes that don't render their own (e.g. 404). The home
 * page, /blog and project pages include the same Footer themselves.
 */
export function ConditionalFooter() {
  const pathname = usePathname();

  if (pathname === '/' || pathname?.startsWith('/blog') || pathname?.startsWith('/project-details')) {
    return null;
  }

  return (
    <div className={`${landingFontVars} bg-black-100 text-white antialiased`}>
      <Footer />
    </div>
  );
}
