// Route: /src/components/brand/profolio-logo.tsx
// Scalvio Bangladesh
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface ProfolioLogoProps {
  href?: string;
  variant?: 'navbar' | 'auth';
  className?: string;
}

export function ProfolioLogo({
  href = '/',
  variant = 'navbar',
  className,
}: ProfolioLogoProps) {
  if (variant === 'auth') {
    return (
      <Link
        href={href}
        aria-label="Profolio Home"
        className={cn('inline-flex flex-col items-center gap-2.5 shrink-0 select-none', className)}
      >
        <Image
          src="/profolio-icon.png"
          alt="Profolio icon"
          width={331}
          height={381}
          priority
          className="h-12 w-auto object-contain"
        />
        <Image
          src="/logo-text.png"
          alt="Profolio"
          width={904}
          height={208}
          priority
          className="h-7 w-auto object-contain dark:invert"
        />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-label="Profolio Home"
      className={cn('inline-flex items-center gap-2 shrink-0 select-none', className)}
    >
      <Image
        src="/profolio-icon.png"
        alt="Profolio icon"
        width={331}
        height={381}
        priority
        className="h-7 w-auto object-contain"
      />
      <Image
        src="/logo-text.png"
        alt="Profolio"
        width={904}
        height={208}
        priority
        className="h-[22px] w-auto object-contain dark:invert"
      />
    </Link>
  );
}
