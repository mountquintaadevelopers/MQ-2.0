/**
 * Animated green border for a rounded (pill) button - drop it inside; the button must be
 * position: relative (`relative` or `glass-btn`). One continuous 3px logo-green gradient border
 * with a light shimmer gliding around it at an even speed. Styles: `.glow-ring` / `.glow-dot` in index.css.
 *   <Button …><GlowRing delay="-2.5s" />Book now</Button>   (delay offsets neighbouring rings)
 */
export function GlowRing({ delay }) {
  return (
    <span className="glow-ring" aria-hidden="true" style={delay ? { '--glow-delay': delay } : undefined}>
      <span className="glow-dot" />
    </span>
  )
}
