/**
 * Star rating, drawn as icons (not emoji / font glyphs): a crisp rounded star, filled in the brand
 * green over an empty one - whole, half or any fraction.
 *   <Stars value={4.5} />            read-only, with "Rated 4.5 out of 5" for screen readers
 *   <StarIcon on />                  a single star (the review form's picker)
 * Colours come from CSS: .star-ico (empty) / .star-ico-on (filled) in styles/landing.css.
 */
const PATH =
  'M12 2.6c.38 0 .73.22.9.56l2.5 5.08 5.6.81c.38.06.7.32.82.69.12.36.02.77-.26 1.03l-4.05 3.95.96 5.58c.06.38-.09.76-.4.98a1 1 0 0 1-1.06.08L12 18.72l-5.01 2.64a1 1 0 0 1-1.06-.08 1 1 0 0 1-.4-.98l.96-5.58-4.05-3.95a1 1 0 0 1-.26-1.03c.12-.37.44-.63.82-.69l5.6-.81 2.5-5.08c.17-.34.52-.56.9-.56Z'

export function StarIcon({ on = false, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`star-ico ${on ? 'star-ico-on' : ''} ${className}`} aria-hidden="true">
      <path d={PATH} />
    </svg>
  )
}

/* The rating stars are drawn by CSS (the same star shape as a mask, .stars-one in landing.css), not one SVG each:
   a page with ten reviews carried ~100 inline SVGs, repeated in every page's HTML and data on all ~800 pages
   (storage and transfer on the free Vercel plan). Same look: the empty star in pale green, the filled part on top. */
export function Stars({ value = 0, size = '1rem', className = '' }) {
  return (
    <span className={`stars ${className}`} role="img" aria-label={`Rated ${value} out of 5`} style={{ '--star': size }}>
      {[0, 1, 2, 3, 4].map((k) => {
        const fill = Math.max(0, Math.min(1, value - k)) // 1 = whole, 0.5 = half, 0 = empty
        return (
          <span key={k} className="stars-one" aria-hidden="true">
            {fill > 0 && <span className="stars-fill" style={fill < 1 ? { width: `${fill * 100}%` } : undefined} />}
          </span>
        )
      })}
    </span>
  )
}
