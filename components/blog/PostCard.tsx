import Link from 'next/link';
import Image from 'next/image';
import { formatDate, postDescription, postSlug, readingMinutes, type Post } from '@/lib/blog';

interface PostCardProps {
  post: Post;
  /** Set for the first card on a page, whose image is the largest paint. */
  priority?: boolean;
  heading?: 'h2' | 'h3';
}

export function PostCard({ post, priority = false, heading: Heading = 'h3' }: PostCardProps) {
  return (
    <Link
      href={`/blog/${postSlug(post)}`}
      className="card-lit group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.015] outline-none transition-[transform,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-white/15 focus-visible:ring-1 focus-visible:ring-white/40"
    >
      {post.thumbnail && (
        <div className="relative aspect-[16/9] overflow-hidden bg-white/[0.03]">
          <Image
            src={post.thumbnail}
            alt=""
            fill
            priority={priority}
            fetchPriority={priority ? 'high' : undefined}
            sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
            className="object-cover opacity-80 transition-all duration-500 group-hover:scale-[1.03] group-hover:opacity-100"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
          {formatDate(post.createdAt)} · {readingMinutes(post.content)} min read
        </span>
        <Heading className="font-display text-lg font-medium leading-snug tracking-tight text-white">{post.title}</Heading>
        <p className="line-clamp-2 text-sm leading-relaxed text-white/55">{postDescription(post)}</p>
      </div>
    </Link>
  );
}
