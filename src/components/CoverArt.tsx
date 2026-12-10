import { useState } from 'react';

interface CoverArtProps {
  src?: string;
  alt: string;
  fallbackIcon?: string;
  fallbackGradient?: string;
  className?: string;
  iconClassName?: string;
  filledIcon?: boolean;
}

export function CoverArt({
  src,
  alt,
  fallbackIcon = 'music_note',
  fallbackGradient = 'from-surface-container-high to-surface-container',
  className = 'w-full h-full object-cover',
  iconClassName = 'text-2xl text-on-surface-variant',
  filledIcon = false,
}: CoverArtProps) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br ${fallbackGradient} flex items-center justify-center`}
        role="img"
        aria-label={alt}
      >
        <span
          className={`material-symbols-outlined ${iconClassName}`}
          style={filledIcon ? { fontVariationSettings: "'FILL' 1" } : undefined}
        >
          {fallbackIcon}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
