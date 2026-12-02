import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { site } from '../../data/config.js'

/**
 * Brand logo - the official stacked Mount Quintaa logo (site.logo.full): the circle-and-mountains
 * mark above the "Mount Quintaa" wordmark. tone: 'dark' = original colours (on cream) | 'light' =
 * cream version (on dark). `className` sets the logo's height (default h-14).
 * (A side-by-side lockup - site.logo.mark + site.logo.wordmark - is also in public/images/brand.)
 */
export function Logo({ tone = 'dark', className = 'h-14', onClick }) {
  const light = tone === 'light'
  return (
    <Link href="/" onClick={onClick} className="inline-flex shrink-0 items-center" aria-label={`${site.name} - home`}>
      <img
        src={light ? site.logo.fullLight : site.logo.full}
        alt=""
        width={light ? 480 : 600}
        height={light ? 438 : 547}
        decoding="async"
        className={`w-auto transition-[height] duration-500 ${className}`}
      />
    </Link>
  )
}
