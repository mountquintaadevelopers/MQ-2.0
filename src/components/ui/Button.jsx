import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { ArrowUpRight } from 'lucide-react'

/**
 * Button - the single CTA component.
 *   <Button to="/contact">…</Button>   internal route
 *   <Button href="https://…">…</Button> external link (new tab unless tel:/mailto:)
 *   <Button onClick={…}>…</Button>      button
 *
 * variant:
 *   'gold'         - THE primary CTA on light backgrounds: dark pill, uppercase label, ivory circle with ↗.
 *   'olive'        - the same CTA in the logo's green (white label).
 *   'light'        - the same CTA on dark backgrounds / photos: ivory pill with a dark circle ↗.
 *   'outlineLight' - secondary on dark/imagery     'outlineDark' - secondary on cream
 *   'forest'       - solid secondary on cream      'link'        - understated text link
 */
const variants = {
  gold: 'bg-forest-deep text-ivory shadow-[0_8px_22px_-4px_var(--color-sage)] hover:bg-emerald',
  olive: 'bg-olive text-white shadow-[0_8px_22px_-4px_var(--color-sage)] hover:bg-olive-dark',
  light: 'bg-ivory text-charcoal shadow-[0_14px_34px_-18px_rgba(0,0,0,0.6)] hover:bg-white',
  outlineLight: 'border border-sand/50 bg-white/[0.06] text-sand backdrop-blur-sm hover:bg-white hover:text-forest',
  outlineDark: 'border border-forest/30 bg-white/40 text-forest backdrop-blur-sm hover:border-forest hover:bg-forest hover:text-sand',
  forest: 'bg-forest text-sand hover:bg-forest-soft',
  link: 'text-current underline decoration-gold decoration-1 underline-offset-[6px] hover:decoration-2',
}
// circle-arrow pills (the signature CTA)
const CIRCLE = { gold: 'bg-ivory text-forest-deep', olive: 'bg-white text-olive', light: 'bg-forest-deep text-ivory' }

const sizes = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-6 text-[0.95rem]',
  lg: 'h-14 px-7 text-base',
}
const circleSizes = {
  sm: { btn: 'h-10 pl-5 pr-1.5 text-[0.68rem]', plain: 'h-10 px-5 text-[0.68rem]', dot: 'size-7' },
  md: { btn: 'h-12 pl-6 pr-1.5 text-[0.72rem]', plain: 'h-12 px-6 text-[0.72rem]', dot: 'size-9' },
  lg: { btn: 'h-14 pl-7 pr-2 text-[0.76rem]', plain: 'h-14 px-7 text-[0.76rem]', dot: 'size-10' },
}

/** The pills are label only (site rule: no arrows on buttons); `arrow` adds the ↗ circle back to a 'gold' / 'olive' / 'light' pill. */
export function Button({
  to,
  href,
  variant = 'gold',
  size = 'md',
  icon: IconCmp,
  iconLeft: IconLeft,
  arrow = false,
  className = '',
  children,
  ...rest
}) {
  const circle = CIRCLE[variant]
  const cls = [
    'btn group inline-flex items-center justify-center whitespace-nowrap rounded-full font-semibold',
    'transition-all duration-300 ease-[var(--ease-luxe)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60',
    variants[variant],
    circle ? `gap-4 uppercase tracking-[0.16em] ${arrow ? circleSizes[size].btn : circleSizes[size].plain}` : 'gap-2.5',
    !circle && (variant === 'link' ? 'h-auto px-0' : sizes[size]),
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = circle ? (
    <>
      {IconLeft && <IconLeft className="-mr-1.5 size-4 shrink-0" aria-hidden="true" strokeWidth={2} />}
      <span>{children}</span>
      {arrow && (
        <span
          className={`grid shrink-0 place-items-center rounded-full transition-transform duration-500 ease-[var(--ease-luxe)] group-hover:rotate-45 ${circle} ${circleSizes[size].dot}`}
          aria-hidden="true"
        >
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </span>
      )}
    </>
  ) : (
    <>
      {IconLeft && <IconLeft className="size-4 shrink-0" aria-hidden="true" strokeWidth={2} />}
      <span>{children}</span>
      {IconCmp && (
        <IconCmp
          className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden="true"
          strokeWidth={2}
        />
      )}
    </>
  )

  if (to) {
    return (
      <Link href={to} className={cls} {...rest}>
        {content}
      </Link>
    )
  }
  if (href) {
    const external = /^https?:/.test(href)
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {content}
      </a>
    )
  }
  return (
    <button type="button" className={cls} {...rest}>
      {content}
    </button>
  )
}
