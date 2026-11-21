import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

/**
 * Accessible modal dialog.
 *  • Renders in a portal, locks page scroll, traps Tab focus inside, closes on Esc / backdrop click.
 *  • Restores focus to the element that opened it.
 *   <Modal open={open} onClose={close} title="Download the Brochure" size="md">…</Modal>
 *
 * size: 'sm' | 'md' | 'lg' | 'video'
 * variant 'card': a tinted header with the title and line centred (an `icon` sits in a white tile above
 * them) - then the content (the site-visit form). Styles: landing.css (mf-*).
 */
const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-3xl',
  video: 'max-w-5xl bg-black',
  card: 'max-w-[34rem]',
}

const SKIP = ':not([disabled]):not([tabindex="-1"])' // also skips the hidden honeypot field
const FOCUSABLE = `a[href], button${SKIP}, textarea${SKIP}, input${SKIP}:not([type="hidden"]), select${SKIP}, iframe, [tabindex]:not([tabindex="-1"])`
const FIELDS = `input${SKIP}:not([type="hidden"]), select${SKIP}, textarea${SKIP}`

export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  hideTitle = false,
  variant = 'default',
  icon: HeadIcon,
  children,
}) {
  const panelRef = useRef(null)
  const titleId = useId()
  const descId = useId()
  // Keep the latest onClose without re-running the open/close effect (which moves focus).
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement
    const { overflow, paddingRight } = document.body.style
    // Compensate for the scrollbar so the page doesn't jump when locking scroll.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    // Focus first field (or the panel) after paint.
    const t = setTimeout(() => {
      const panel = panelRef.current
      const first = panel?.querySelector(FIELDS) || panel?.querySelector(FOCUSABLE)
      ;(first || panel)?.focus()
    }, 30)

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current()
      }
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null)
        if (!nodes.length) return
        const first = nodes[0]
        const last = nodes[nodes.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div className="animate-fade-in absolute inset-0 bg-forest-deep/75 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
        className={`animate-pop-in relative max-h-[92dvh] w-full overflow-y-auto bg-white shadow-2xl outline-none ${variant === 'card' ? 'mf-panel' : 'rounded-t-md sm:rounded-xl'} ${sizes[size]}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className={`absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full transition-colors ${
            size === 'video' ? 'bg-black/50 text-white hover:bg-black/70' : 'text-forest hover:bg-forest/10'
          }`}
        >
          <X className="size-5" aria-hidden="true" />
        </button>

        {variant === 'card' ? (
          <>
            <header className="mf-head">
              {HeadIcon && (
                <span className="mf-iconrow">
                  <span className="mf-icon" aria-hidden="true">
                    <HeadIcon className="size-7" strokeWidth={1.7} />
                  </span>
                </span>
              )}
              <h2 id={titleId} className="mf-title">
                {title}
              </h2>
              {description && (
                <p id={descId} className="mf-desc">
                  {description}
                </p>
              )}
            </header>
            <div className="mf-body">{children}</div>
          </>
        ) : size === 'video' ? (
          <>
            <h2 id={titleId} className="sr-only">
              {title}
            </h2>
            {children}
          </>
        ) : (
          <div className="px-5 pb-7 pt-10 sm:px-9 sm:pb-9">
            {title && (
              <header className={`mb-6 pr-10 ${hideTitle ? 'sr-only' : ''}`}>
                <h2 id={titleId} className="text-3xl leading-tight text-forest sm:text-4xl">
                  {title}
                </h2>
                {description && (
                  <p id={descId} className="mt-2 text-sm leading-relaxed text-stone">
                    {description}
                  </p>
                )}
              </header>
            )}
            {children}
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
