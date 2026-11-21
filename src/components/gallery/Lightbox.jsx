import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'

/**
 * Full-screen viewer for the gallery.
 *  • items: [{ kind: 'photo', src, alt, caption, label } | { kind: 'film', mp4, youtube, title, description, poster }]
 *  • ← / → keys, swipe, or the arrow buttons move through `items`; Esc / backdrop / × closes.
 *  • Locks page scroll, keeps Tab inside, returns focus to the tile that opened it.
 */
export function Lightbox({ items, index, onIndex, onClose, note }) {
  const rootRef = useRef(null)
  const closeRef = useRef(null)
  const swipe = useRef(null)
  const open = index != null && items[index]
  const n = items.length
  const go = (d) => onIndex((index + d + n) % n)

  // latest handlers for the key listener without re-binding
  const keys = useRef()
  keys.current = { go, onClose, n }

  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e) => {
      const k = keys.current
      if (e.key === 'Escape') k.onClose()
      else if (e.key === 'ArrowRight' && k.n > 1) k.go(1)
      else if (e.key === 'ArrowLeft' && k.n > 1) k.go(-1)
      else if (e.key === 'Tab' && rootRef.current) {
        const f = [...rootRef.current.querySelectorAll('button, video, iframe, a[href]')]
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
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
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      prevFocus?.focus?.({ preventScroll: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!open])

  // warm the neighbours so next / previous open instantly
  useEffect(() => {
    if (!open || n < 2) return
    for (const d of [1, -1]) {
      const it = items[(index + d + n) % n]
      if (it.kind === 'photo') new Image().src = it.src
    }
  }, [open, index, items, n])

  if (!open) return null
  const it = items[index]

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={it.kind === 'film' ? `Film: ${it.title}` : `Photo ${index + 1} of ${n}: ${it.caption}`}
      className="gl-lb fixed inset-0 z-[110] flex flex-col bg-[#0b0b0a]/95 text-sand backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onPointerDown={(e) => (swipe.current = e.clientX)}
      onPointerUp={(e) => {
        if (swipe.current == null || n < 2) return
        const dx = e.clientX - swipe.current
        swipe.current = null
        if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1)
      }}
    >
      {/* top bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <p className="font-display text-sm tracking-[0.2em] text-sand/70" aria-hidden="true">
          {n > 1 && (
            <>
              <span className="text-sand">{String(index + 1).padStart(2, '0')}</span> / {String(n).padStart(2, '0')}
            </>
          )}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close viewer"
          className="grid size-11 place-items-center rounded-full border border-sand/25 transition-colors hover:bg-white hover:text-forest"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {it.kind === 'photo' ? (
          <img key={it.src} src={it.src} alt={it.alt} className="gl-lb-media max-h-full max-w-full rounded-lg object-contain shadow-[0_30px_80px_rgba(0,0,0,0.5)]" />
        ) : it.youtube ? (
          <div key={it.youtube} className="gl-lb-media aspect-video w-full max-w-5xl overflow-hidden rounded-lg bg-black">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${it.youtube}?autoplay=1&rel=0`}
              title={it.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="size-full"
            />
          </div>
        ) : (
          <video key={it.mp4} src={it.mp4} poster={it.poster} controls autoPlay playsInline className="gl-lb-media max-h-full w-full max-w-5xl rounded-lg bg-black" />
        )}

        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous"
              className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-sand/25 bg-black/30 transition-colors hover:bg-white hover:text-forest sm:grid lg:left-6"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next"
              className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full border border-sand/25 bg-black/30 transition-colors hover:bg-white hover:text-forest sm:grid lg:right-6"
            >
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* caption */}
      <div key={index} className="gl-lb-cap flex flex-col items-center gap-1 px-6 pb-6 pt-4 text-center sm:pb-8">
        {it.label && <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-gold-light">{it.label}</p>}
        <p className="font-display text-xl text-sand sm:text-2xl">{it.caption || it.title}</p>
        {(it.kind === 'film' ? it.description : note) && <p className="max-w-xl text-xs text-sand/75">{it.kind === 'film' ? it.description : note}</p>}
        {n > 1 && (
          <div className="mt-3 flex gap-3 sm:hidden">
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className="grid size-11 place-items-center rounded-full border border-sand/25">
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className="grid size-11 place-items-center rounded-full border border-sand/25">
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
