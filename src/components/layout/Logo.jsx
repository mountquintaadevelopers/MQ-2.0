import { Link } from 'react-router'
import { site } from '../../data/config.js'

/**
 * Brand logo — the official Mount Quintaa artwork (site.logo): the circle-and-mountains mark beside
 * the "Mount Quintaa" wordmark (the stacked logo's two parts, side by side so the name stays legible
 * at header size). tone: 'dark' = original colours (on cream) | 'light' = cream version (on dark).
 */
export function Logo({ tone = 'dark', className = '', onClick }) {
  const light = tone === 'light'
  const { logo } = site
  return (
    <Link
      to="/"
      onClick={onClick}
      className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap sm:gap-3 ${className}`}
      aria-label={`${site.name} — home`}
    >
      <img
        src={light ? logo.markLight : logo.mark}
        alt=""
        width="182"
        height="160"
        decoding="async"
        className="h-9 w-auto sm:h-10"
      />
      <img
        src={light ? logo.wordmarkLight : logo.wordmark}
        alt=""
        width="666"
        height="72"
        decoding="async"
        className="h-[15px] w-auto sm:h-[17px]"
      />
    </Link>
  )
}
