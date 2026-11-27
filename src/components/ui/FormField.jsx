import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Labelled form control with inline error messaging wired up for screen readers.
 * Renders <input> by default; pass as="select" with <option> children for selects.
 * tone: 'light' (on cream) | 'dark' (on imagery/forest)
 * A password field (type="password") gets an eye button to show / hide what's typed.
 */
export function FormField({ label, error, hint, as: Tag = 'input', tone = 'light', optional, className = '', children, ...props }) {
  const id = useId()
  const errId = `${id}-err`
  const hintId = `${id}-hint`
  const dark = tone === 'dark'
  const isPassword = Tag === 'input' && props.type === 'password'
  const [shown, setShown] = useState(false)

  const control = (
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
        isPassword && 'pr-12', // room for the eye button
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
      {...(isPassword ? { type: shown ? 'text' : 'password' } : {})}
    >
      {children}
    </Tag>
  )

  return (
    <div className={className}>
      <label htmlFor={id} className={`mb-1.5 block text-sm font-semibold ${dark ? 'text-sand/85' : 'text-charcoal'}`}>
        {label}
        {optional && <span className="ml-1 font-normal opacity-70">(optional)</span>}
      </label>
      {isPassword ? (
        <div className="relative">
          {control}
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? 'Hide password' : 'Show password'}
            aria-pressed={shown}
            aria-controls={id}
            title={shown ? 'Hide password' : 'Show password'}
            className={`absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full transition-colors ${
              dark ? 'text-sand/70 hover:bg-white/10 hover:text-sand' : 'text-stone hover:bg-forest/[0.06] hover:text-charcoal'
            }`}
          >
            {shown ? <EyeOff className="size-[18px]" aria-hidden="true" /> : <Eye className="size-[18px]" aria-hidden="true" />}
          </button>
        </div>
      ) : (
        control
      )}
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

/** Hidden honeypot field - bots fill it, humans never see it. */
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
