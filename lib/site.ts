// Single source of truth for the public site URL and identity used in SEO metadata.
// The live site serves on the apex domain (www redirects to it), so canonicals must too.
export const SITE_URL = 'https://milankatira.com';
export const SITE_NAME = 'Milan Katira';

export const SITE_TITLE = 'Milan Katira — Full-stack Engineer';
export const SITE_DESCRIPTION =
  'Milan Katira is a full-stack engineer (SDE-II at GoHighLevel) with 5+ years building SaaS products and developer tools with React, Next.js and Node.js.';

export const OG_IMAGE = `${SITE_URL}/og`;

/** Titles longer than this tend to be cut off in search results. */
const TITLE_MAX = 60;

/** Page title with the site name appended only when both fit. */
export function pageTitle(title: string): { absolute: string } {
  const full = `${title} | ${SITE_NAME}`;
  return { absolute: full.length <= TITLE_MAX ? full : title };
}

/** Collapses whitespace and shortens text to a search-snippet length, cutting between words. */
export function metaDescription(text: string, max = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, '').replace(/[\s,;:.–—-]+$/, '')}…`;
}

export const PERSON_ID = `${SITE_URL}/#person`;

export const PERSON = {
  name: 'Milan Katira',
  jobTitle: 'Full-stack Engineer (SDE-II)',
  worksFor: 'GoHighLevel',
  image: `${SITE_URL}/milan_katira.jpeg`,
  sameAs: [
    'https://github.com/milankatira',
    'https://www.linkedin.com/in/milan-katira/',
    'https://twitter.com/milankatira26',
    'https://www.npmjs.com/~milankatira',
  ],
  knowsAbout: [
    'Full-stack development',
    'React',
    'Next.js',
    'Node.js',
    'TypeScript',
    'MongoDB',
    'PostgreSQL',
    'System design',
    'SaaS',
    'Developer tools',
  ],
};

/** Short Person node for author/publisher fields; the full node lives on the home page. */
export const PERSON_REF = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PERSON.name,
  url: SITE_URL,
  image: PERSON.image,
  jobTitle: PERSON.jobTitle,
  sameAs: PERSON.sameAs,
};

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}
