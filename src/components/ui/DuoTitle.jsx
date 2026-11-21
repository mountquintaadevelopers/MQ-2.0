/**
 * Section title - one natural, sentence-case line (Plus Jakarta Sans semibold, like the hero).
 * It rises in as it scrolls into view (motion.css / landing.css, scroll-driven where supported).
 *   <DuoTitle id="x" title="Which plot is right for you?" />      light → for dark sections
 * (`main` is still accepted as the title for older call sites; the old "- sub-line" is gone on purpose.)
 */
export function DuoTitle({ as: Tag = 'h2', id, title, main, light = false, align = 'left', className = '' }) {
  return (
    <Tag id={id} className={`duo ${align === 'center' ? 'text-center' : ''} ${className}`}>
      <span className={`duo-main block ${light ? 'text-sand' : 'text-forest'}`}>{title ?? main}</span>
    </Tag>
  )
}
