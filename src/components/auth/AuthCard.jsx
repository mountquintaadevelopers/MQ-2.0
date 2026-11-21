import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../layout/Logo.jsx'

/**
 * The frame of the staff pages (login, sign-up, account): the logo, then one card in the site-visit
 * card's style (pale sage header with the title, white body - mf-* / lf in styles/landing.css), and a
 * way back to the website. Page backdrop and small extras: styles/auth.css (auth-*).
 *
 *   <AuthCard title="Staff login" description="…">…form…</AuthCard>
 */
export function AuthCard({ title, description, children, footer }) {
  return (
    <div className="auth-page">
      <Logo className="h-16" />
      <section className="auth-card mf-panel" aria-labelledby="auth-card-title">
        <div className="mf-head">
          <h1 id="auth-card-title" className="mf-title">
            {title}
          </h1>
          {description && <p className="mf-desc">{description}</p>}
        </div>
        <div className="mf-body lf">{children}</div>
      </section>
      {footer && <div className="auth-card-footer">{footer}</div>}
      <Link href="/" className="auth-back-link">
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to website
      </Link>
    </div>
  )
}

/** A line above the form: an error (tone="error"), a note (tone="info") or a success (tone="success"). */
export function AuthMessage({ tone = 'info', children }) {
  return (
    <p className="auth-message" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}
