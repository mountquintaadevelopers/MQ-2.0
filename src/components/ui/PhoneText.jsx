/**
 * A shorter wording for phones (< 640px). Both versions are in the page; CSS shows one, so screen
 * readers also get only the one on screen. Without `short` it simply renders the full text.
 *   <PhoneText short={amenities.introShort}>{amenities.intro}</PhoneText>
 */
export function PhoneText({ short, children }) {
  if (!short) return children
  return (
    <>
      <span className="sm:hidden">{short}</span>
      <span className="max-sm:hidden">{children}</span>
    </>
  )
}
