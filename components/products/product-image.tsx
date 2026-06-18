'use client';

import { useState } from 'react';
import { Package } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  src?: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
}

export function ProductImage({ src, alt, className, iconClassName }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={cn('flex shrink-0 items-center justify-center rounded-lg bg-primary/10', className)}>
        <Package className={cn('text-primary', iconClassName)} />
      </div>
    );
  }

  return (
    <div className={cn('shrink-0 overflow-hidden rounded-lg bg-muted', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
