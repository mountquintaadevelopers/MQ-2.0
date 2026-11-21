import { Camera } from 'lucide-react'

/**
 * Media - responsive, lazy-loaded image (AVIF → WebP → fallback via <picture>), or a clearly
 * LABELLED placeholder when no `src` is set yet (flat tone + "Photo placeholder" + shot brief).
 *
 *   <Media src="/images/clubhouse.webp" avif="/images/clubhouse.avif"
 *          srcSet="/images/clubhouse-800.webp 800w, /images/clubhouse-1600.webp 1600w"
 *          sizes="(min-width:1024px) 33vw, 100vw" alt="Clubhouse at Mount Quintaa" />
 *
 * Props: src, avif (single URL or srcset), srcSet, sizes, alt (always descriptive),
 *        label (shot brief for placeholders), tone, priority (eager + high fetch priority for LCP),
 *        width/height (intrinsic size - prevents layout shift), showLabel, className, imgClassName.
 */
const tones = {
  forest: 'bg-[#2e2f2c] text-sand/75',
  sand: 'bg-[#ddd2bc] text-forest/70',
  dusk: 'bg-[#5d6450] text-sand/80',
}

export function Media({
  src,
  avif,
  srcSet,
  sizes,
  alt = '',
  label,
  tone = 'forest',
  priority = false,
  width,
  height,
  showLabel = true,
  className = '',
  imgClassName = '',
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-sand-dark ${className}`}>
        <picture>
          {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            width={width}
            height={height}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : 'auto'}
            className={`h-full w-full object-cover ${imgClassName}`}
          />
        </picture>
      </div>
    )
  }

  return (
    <div
      role="img"
      aria-label={alt ? `${alt} (placeholder image)` : 'Placeholder image'}
      className={`relative overflow-hidden ${tones[tone]} ${className}`}
    >
      <svg
        className={`absolute inset-0 h-full w-full opacity-25 ${imgClassName}`}
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path d="M0 230 L90 150 L140 190 L215 110 L300 200 L400 140 V300 H0Z" fill="currentColor" opacity="0.35" />
        <circle cx="300" cy="80" r="26" fill="currentColor" opacity="0.4" />
      </svg>
      {showLabel && (
        <p className="absolute bottom-3 left-3 right-3 flex flex-col items-start gap-1 text-[0.7rem] leading-snug">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-black/25 px-2 py-1 font-semibold uppercase tracking-[0.12em]">
            <Camera className="size-3" aria-hidden="true" /> Photo placeholder
          </span>
          {label && <span className="hidden max-w-full opacity-90 sm:block">{label}</span>}
        </p>
      )}
    </div>
  )
}
