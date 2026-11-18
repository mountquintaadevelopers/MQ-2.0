import { useId } from 'react'

/**
 * Labelled form control with inline error messaging wired up for screen readers.
 * Renders <input> by default; pass as="select" with <option> children for selects.
 * tone: 'light' (on cream) | 'dark' (on imagery/forest)
 */
export function FormField({ label, error, hint, as: Tag = 'input', tone = 'light', optional, className = '', children, ...props }) {
  const id = useId()
  const errId = `${id}-err`
  const hintId = `${id}-hint`
  const dark = tone === 'dark'

  return (
    <div className={className}>
      <label htmlFor={id} className={`mb-1.5 block text-sm font-semibold ${dark ? 'text-sand/85' : 'text-charcoal'}`}>
        {label}
        {optional && <span className="ml-1 font-normal opacity-70">(optional)</span>}
      </label>
      <Tag
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error && errId, hint && hintId].filter(Boolean).join(' ') || undefined}
        className={[
          'h-12 w-full rounded-xl border px-4 text-[0.95rem] transition-colors duration-200 outline-none focus:border-gold focus:ring-2 focus:ring-gold/30',
          dark
            ? 'border-sand/25 bg-white/10 text-sand placeholder:text-sand/45 [color-scheme:dark]'
            : 'border-forest/20 bg-white/70 text-charcoal placeholder:text-stone/60',
          error && 'border-red-500/80',
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {children}
      </Tag>
      {hint && !error && (
        <p id={hintId} className={`mt-1 text-xs ${dark ? 'text-sand/60' : 'text-stone'}`}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} role="alert" className={`mt-1.5 text-xs font-medium ${dark ? 'text-red-200' : 'text-red-700'}`}>
          {error}
        </p>
      )}
    </div>
  )
}

/** Hidden honeypot field — bots fill it, humans never see it. */
export function Honeypot({ value, onChange }) {
  return (
    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
      <label>
        Company
        <input type="text" name="company" tabIndex={-1} autoComplete="off" value={value} onChange={onChange} />
      </label>
    </div>
  )
}
