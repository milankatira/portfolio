import type { Metadata } from 'next';
import { BlogTopBar } from '@/components/blog/BlogTopBar';
import { PostCard } from '@/components/blog/PostCard';
import { GlowBackground } from '@/components/landing/primitives/GlowBackground';
import { Footer } from '@/components/ui/footer-section';
import { getAllPosts, postSlug } from '@/lib/blog';
import { PERSON_REF, SITE_URL, breadcrumbJsonLd, pageTitle } from '@/lib/site';

export const revalidate = 3600;

const description =
  'Articles by Milan Katira on full-stack engineering, Node.js, React, Next.js, databases and building developer tools.';

export const metadata: Metadata = {
  title: pageTitle('Blog: Full-Stack Engineering Notes'),
  description,
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: 'Blog | Milan Katira',
    description,
    url: `${SITE_URL}/blog`,
    siteName: 'Milan Katira',
    type: 'website',
    images: [{ url: `${SITE_URL}/og?title=Notes%20from%20the%20build&subtitle=${encodeURIComponent(description)}`, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blog | Milan Katira',
    description,
    creator: '@milankatira26',
    images: [`${SITE_URL}/og?title=Notes%20from%20the%20build&subtitle=${encodeURIComponent(description)}`],
  },
};

export default async function BlogListPage() {
  const posts = await getAllPosts();

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      '@id': `${SITE_URL}/blog#blog`,
      url: `${SITE_URL}/blog`,
      name: 'Milan Katira’s blog',
      description,
      inLanguage: 'en',
      author: PERSON_REF,
      blogPost: posts.map((post) => ({
        '@type': 'BlogPosting',
        headline: post.title,
        url: `${SITE_URL}/blog/${postSlug(post)}`,
        datePublished: post.createdAt,
      })),
    },
    breadcrumbJsonLd([
      { name: 'Home', url: SITE_URL },
      { name: 'Blog', url: `${SITE_URL}/blog` },
    ]),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <BlogTopBar back={{ href: '/', label: 'Home' }} />
      <main className="relative">
        <GlowBackground />
        <div className="relative mx-auto max-w-6xl px-5 pb-24 pt-36 sm:px-8 md:pt-44">
          <header className="max-w-2xl">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-white/50">
              <span className="h-px w-6 bg-white/25" aria-hidden />
              Writing
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
              Notes from the <span className="font-serif font-normal italic">build</span>
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-white/55">{description}</p>
          </header>

          {posts.length > 0 ? (
            <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <PostCard key={post._id} post={post} priority={i === 0} heading="h2" />
              ))}
            </div>
          ) : (
            <p className="mt-14 text-white/55">New writing is on the way.</p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
