import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  objectPosition?: string;
  monochrome?: boolean;
  hoverColorize?: boolean;
}

export function EditorialImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  objectPosition = 'center center',
  monochrome = false,
  hoverColorize = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-silk text-slate-muted ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-5 w-5 opacity-60" aria-hidden="true" />
        <span className="mt-2 px-3 text-center text-xs">{alt}</span>
      </div>
    );
  }

  const filterClasses = monochrome
    ? hoverColorize
      ? 'grayscale contrast-[1.06] group-hover:grayscale-0 group-hover:contrast-100'
      : 'grayscale contrast-[1.06]'
    : '';

  const positionClass = /\b(absolute|fixed|sticky)\b/.test(containerClassName)
    ? ''
    : 'relative';

  return (
    <div className={`${positionClass} overflow-hidden bg-silk ${containerClassName}`}>
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        style={{ objectPosition }}
        className={`h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${filterClasses} ${className}`}
      />
    </div>
  );
}
