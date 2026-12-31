import { Projects } from '@/data/projects';
import { getAllPosts, postDescription, postSlug } from '@/lib/blog';
import { PERSON, SITE_DESCRIPTION, SITE_NAME, SITE_URL, metaDescription } from '@/lib/site';

// Markdown index of the site for AI assistants (llmstxt.org).
export const dynamic = 'force-static';
export const revalidate = 3600;

const link = (title: string, url: string, note: string) =>
  `- [${title.replace(/[[\]]/g, '')}](${url}): ${metaDescription(note)}`;

export async function GET() {
  let posts: Awaited<ReturnType<typeof getAllPosts>> = [];
  try {
    posts = await getAllPosts();
  } catch (error) {
    console.error('llms.txt: failed to load posts', error);
  }

  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## Projects',
    '',
    ...Projects.map((p) => link(p.title, `${SITE_URL}/project-details/${p.slug}`, p.description)),
    '',
  ];

  if (posts.length > 0) {
    lines.push(
      '## Articles',
      '',
      ...posts.map((p) => link(p.title, `${SITE_URL}/blog/${postSlug(p)}`, postDescription(p))),
      '',
    );
  }

  lines.push('## Profiles', '', ...PERSON.sameAs.map((url) => `- [${new URL(url).hostname.replace('www.', '')}](${url})`), '');

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
