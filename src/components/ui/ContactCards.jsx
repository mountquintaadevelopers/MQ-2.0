'use client'

import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)

/** The light inside a card sits where the cursor is (CSS moves it with transform only). Also used by the
 *  contact page's own cards (views/Contact.jsx). */
export function onCardMove(e) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}

/** An email address breaks neatly before the @, never mid-word. */
const breakAt = (s) =>
  s.includes('@') ? (
    <>
      {s.split('@')[0]}
      <wbr />@{s.split('@')[1]}
    </>
  ) : (
    s
  )

/** The card's one button: an action, a page on the site, or an outside / tel / mail link. */
function CardButton({ action, href, onClick, external, aria }) {
  const props = { className: 'ct-btn', 'aria-label': aria }
  if (onClick)
    return (
      <button type="button" onClick={onClick} {...props}>
        {action}
      </button>
    )
  if (href.startsWith('/'))
    return (
      <Link href={href} {...props}>
        {action}
      </Link>
    )
  return (
    <a href={href} {...props} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {action}
    </a>
  )
}

/**
 * One card type for "how to reach us / how to visit" (Contact page, About's closing section):
 * an animated icon in a tile, a title, one line and one button, four across on desktop. With a mouse
 * the card lifts, a soft light follows the cursor inside it and the icon fills with olive (landing.css, ct-*).
 * items: { Ico, title, text, action, href? | onClick?, external?, aria? }; `level`: the title's heading level.
 */
export function ContactCards({ items, level = 3, className = '' }) {
  const H = `h${level}`
  return (
    <ul className={`ct-cards ${className}`}>
      {items.map(({ Ico, title, text, ...button }, k) => (
        <li key={title} data-rv="up" style={{ '--rv-i': k }}>
          <article className="ct-card" onPointerMove={onCardMove}>
            <span className="ct-shine" aria-hidden="true" />
            <span className="ct-icon" aria-hidden="true">
              <Ico className="ct-ico" />
            </span>
            <H className="ct-title">{title}</H>
            <p className="ct-text">{breakAt(text)}</p>
            <CardButton {...button} />
          </article>
        </li>
      ))}
    </ul>
  )
}
