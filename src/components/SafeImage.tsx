import { useState } from 'react';
import { Sprout } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SafeImage({ src, alt, className = 'w-full h-48 object-cover' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#174B38] via-[#2F7D50] to-[#A7D7A8] flex flex-col items-center justify-center text-white/90 gap-2 p-4`}
        role="img"
        aria-label={alt}
      >
        <Sprout className="w-8 h-8 opacity-90" />
        <span className="text-xs font-medium text-center line-clamp-2 opacity-90">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
