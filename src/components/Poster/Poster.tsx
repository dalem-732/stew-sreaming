import { useState } from 'react';
import { toSafeImageUrl } from '@/utils/url';
import { POSTER_PLACEHOLDER } from '@/utils/placeholders';

interface PosterProps {
  src: string | undefined;
  alt: string;
  className?: string;
}

export function Poster({ src, alt, className }: PosterProps) {
  const safeSrc = toSafeImageUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPlaceholder = safeSrc === null || failedSrc === safeSrc;

  return (
    <img
      src={showPlaceholder ? POSTER_PLACEHOLDER : safeSrc}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(safeSrc)}
    />
  );
}
