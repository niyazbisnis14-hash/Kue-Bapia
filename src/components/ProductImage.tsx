import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  accentHex?: string;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  fallbackTitle,
  accentHex = '#1B4332',
  className = '',
}: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F3F2EE]"
        aria-label={alt}
      >
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center mb-3 text-white"
          style={{ backgroundColor: accentHex }}
        >
          <Utensils className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="font-serif text-sm font-medium text-[#1C1917] leading-snug">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
