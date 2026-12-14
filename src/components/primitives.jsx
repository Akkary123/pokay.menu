import { useEffect, useRef, useState } from 'react';

/** The real POKAY wordmark (traced from the supplied logo). */
export function Logo({ variant = 'navy', className = '', alt = 'POKAY' }) {
  return (
    <img
      src={`/brand/pokay-${variant}.png`}
      alt={alt}
      width="1246"
      height="263"
      className={`block h-auto select-none ${className}`}
      draggable="false"
    />
  );
}

/** The orange arc from the logo's "A" — POKAY's signature mark. */
export function Arc({ className = '', draw = false, strokeWidth }) {
  return (
    <svg viewBox="0 0 120 60" fill="none" aria-hidden="true" className={className} preserveAspectRatio={strokeWidth ? 'none' : undefined}>
      {strokeWidth ? (
        <path
          d="M4 56 C 26 26, 60 8, 116 4"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength="1"
          vectorEffect="non-scaling-stroke"
          className={draw ? 'arc-draw' : ''}
        />
      ) : (
        <path d="M2 58 C 18 30, 52 8, 118 2 C 70 14, 40 34, 22 58 Z" fill="currentColor" />
      )}
    </svg>
  );
}

/** Image with a shimmering well while loading and a soft fade on arrival. */
export function Img({ image, alt, sizes, className = '', imgClassName = '', priority = false, fit = 'cover', style }) {
  const [loaded, setLoaded] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true);
  }, []);
  return (
    <div className={`img-well overflow-hidden ${/\babsolute\b/.test(className) ? '' : 'relative'} ${className}`} data-loaded={loaded} style={style}>
      <img
        ref={ref}
        src={image.src}
        srcSet={image.srcSet}
        sizes={sizes}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 h-full w-full transition-[opacity,transform,scale] duration-[900ms] ease-[var(--ease-out-soft)] ${
          fit === 'contain' ? 'object-contain' : 'object-cover'
        } ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
    </div>
  );
}

/** Honest placeholder for dishes POKAY hasn't photographed yet. */
export function PhotoPlaceholder({ name, label, className = '', large = false }) {
  return (
    <div className={`relative flex flex-col justify-between overflow-hidden bg-navy text-white ${className}`}>
      <Arc className={`absolute -end-6 -bottom-4 text-orange/90 rtl:-scale-x-100 ${large ? 'w-56' : 'w-28'}`} />
      <span className={`eyebrow relative text-white/60 ${large ? 'p-6' : 'p-3'}`}>{label}</span>
      <span className={`font-display relative leading-[0.95] ${large ? 'p-6 pe-24 text-5xl max-md:hidden' : 'p-3 pe-12 text-2xl'}`}>{name}</span>
    </div>
  );
}

export function Price({ children, className = '' }) {
  return <span className={`tabular-nums whitespace-nowrap ${className}`}>{children}</span>;
}
