'use client'

import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CircleCheck, CircleAlert, X } from 'lucide-react'

/**
 * Minimal toast system. Usage:
 *   const toast = useToast()
 *   toast({ title: 'Thank you!', message: 'We will call you shortly.' })
 *   toast({ tone: 'error', title: 'Something went wrong' })
 * Announced to screen readers via an aria-live region.
 */
const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const push = useCallback(
    ({ title, message, tone = 'success', duration = 6000 }) => {
      const id = ++idRef.current
      setToasts((t) => [...t.slice(-2), { id, title, message, tone }])
      setTimeout(() => dismiss(id), duration)
    },
    [dismiss]
  )

  const value = useMemo(() => push, [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[120] flex flex-col items-center gap-3 px-4 md:bottom-8 md:items-end md:pr-8"
      >
        {toasts.map((t) => {
          const Icon = t.tone === 'error' ? CircleAlert : CircleCheck
          return (
            <div
              key={t.id}
              role={t.tone === 'error' ? 'alert' : 'status'}
              className="animate-pop-in pointer-events-auto flex w-full max-w-sm items-start gap-3 border-l-4 border-gold bg-charcoal p-4 text-sand"
            >
              <Icon className={`mt-0.5 size-5 shrink-0 ${t.tone === 'error' ? 'text-red-300' : 'text-gold-light'}`} aria-hidden="true" />
              <div className="flex-1 text-sm">
                <p className="font-semibold">{t.title}</p>
                {t.message && <p className="mt-0.5 text-sand/75">{t.message}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="-m-1 p-1 text-sand/70 hover:text-sand"
                aria-label="Dismiss notification"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
