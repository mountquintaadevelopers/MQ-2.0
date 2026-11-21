/**
 * Card - shared surface for benefits, testimonials and plot details.
 * tone: 'cream' (frosted glass) | 'forest' | 'outline'      interactive: lift + gold edge on hover.
 */
const tones = {
  cream: 'glass text-charcoal',
  forest: 'bg-forest text-sand border border-forest',
  outline: 'bg-transparent border border-forest/15',
}

export function Card({ as: Tag = 'div', tone = 'cream', interactive = false, className = '', children, ...rest }) {
  return (
    <Tag
      className={[
        'relative overflow-hidden rounded-2xl',
        tones[tone],
        interactive &&
          'transition-all duration-500 ease-[var(--ease-luxe)] hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_24px_50px_-30px_rgba(29,30,28,0.5)]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </Tag>
  )
}
