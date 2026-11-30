import { useState } from 'react';
import { Landmark } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#f1ede9] via-[#e6e2de] to-[#d5c4ac] text-[#514533] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Landmark className="w-7 h-7 text-[#7d5700] mb-1.5 opacity-80" strokeWidth={1.5} />
        <span className="font-[family-name:var(--font-display)] text-xs font-semibold text-[#1c1b1a] leading-snug max-w-[18ch]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
