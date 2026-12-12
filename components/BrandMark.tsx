import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { profile } from '@/components/landing/data';

/**
 * The site's logo lockup — profile photo + name — used by every nav, top bar
 * and footer so the brand looks identical end to end.
 */
export function BrandMark({
  href = '/#top',
  priority = false,
  className,
}: {
  href?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex w-fit items-center gap-2.5 rounded-full font-display text-sm font-semibold tracking-tight text-white outline-none focus-visible:ring-1 focus-visible:ring-white/40',
        className,
      )}
    >
      <span className="relative flex h-8 w-8 shrink-0 overflow-hidden rounded-full border border-white/15">
        <Image
          src={profile.photo}
          alt=""
          width={64}
          height={64}
          priority={priority}
          className="h-full w-full object-cover"
        />
      </span>
      <span>{profile.name}</span>
    </Link>
  );
}
