import React, { useState } from 'react';
import { Heart } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#650018] via-[#7A0924] to-[#4A0012] text-[#E8C99B] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Heart className="w-8 h-8 mb-2 opacity-80" strokeWidth={1.5} />
        <p className="font-serif italic text-base text-[#FFF8F3]/90 max-w-[18ch]">
          {fallbackTitle || alt}
        </p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
