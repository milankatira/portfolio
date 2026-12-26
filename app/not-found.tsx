'use client';

import { CtaButton } from '@/components/landing/primitives/CtaButton';
import { BlogTopBar } from '@/components/blog/BlogTopBar';
import { landingFontVars } from '@/components/landing/fonts';
import { Footer } from '@/components/ui/footer-section';

export default function NotFound() {
  return (
    <div className={`${landingFontVars} min-h-dvh bg-black-100 text-white antialiased`}>
      <div className="relative flex flex-col items-center justify-center min-h-screen">
        <BlogTopBar back={{ href: '/', label: 'Home' }} />
        <h1 className="text-9xl font-bold text-cyan-500">404</h1>
        <h2 className="text-3xl font-semibold mt-4">Page Not Found</h2>
        <p className="text-lg mt-2 text-gray-400">Sorry, the page you are looking for does not exist.</p>
        <CtaButton href="/" className="mt-8">
          Go back to Home
        </CtaButton>
      </div>
      <Footer />
    </div>
  );
}
