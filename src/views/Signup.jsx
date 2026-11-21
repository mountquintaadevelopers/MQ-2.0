'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Loader2, MailCheck } from 'lucide-react'
import { AuthCard, AuthMessage } from '../components/auth/AuthCard.jsx'
import { Button } from '../components/ui/Button.jsx'
import { FormField } from '../components/ui/FormField.jsx'
import { signup } from '../lib/authActions.js'

/**
 * /signup - name, 10-digit phone, email, password (8+) and confirm. Always creates a client account;
 * staff roles are given by an admin (lib/authActions.js). With email confirmation on, the card then
 * asks them to open the link in their inbox.
 */
const EMPTY = { fullName: '', phone: '', email: '', password: '', confirm: '' }

export function Signup({ connected = true }) {
  const [state, action, pending] = useActionState(signup, {})
  const [values, setValues] = useState(EMPTY)
  const errors = state.errors || {}
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))
  const loginLink = (
    <>
      Already have an account?{' '}
      <Link href="/login" className="auth-inline-link">
        Log in
      </Link>
    </>
  )

  if (state.done) {
    return (
      <AuthCard title="Check your email" description={`We’ve sent a link to ${state.email}. Open it to confirm your account.`} footer={loginLink}>
        <div className="auth-done" role="status">
          <MailCheck className="mx-auto size-12 text-olive" strokeWidth={1.25} aria-hidden="true" />
          <p>No email? Check your spam folder, or wait a minute and try again.</p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Create an account" description="Your name and number help our team reach you." footer={loginLink}>
      {!connected && <AuthMessage>Supabase isn’t connected yet, so sign-up doesn’t work yet.</AuthMessage>}
      {/* not connected: the note above already says so - don't repeat it in red */}
      {state.message && connected && <AuthMessage tone="error">{state.message}</AuthMessage>}

      <form action={action} noValidate className="grid gap-4">
        <FormField label="Full name" name="fullName" autoComplete="name" value={values.fullName} onChange={set('fullName')} error={errors.fullName} required />
        <FormField
          label="Phone number"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          value={values.phone}
          onChange={set('phone')}
          error={errors.phone}
          required
        />
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} required />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          required
        />
        <FormField
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={set('confirm')}
          error={errors.confirm}
          required
        />
        <Button type="submit" size="lg" variant="olive" className="lf-submit mt-2 w-full" disabled={pending}>
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Creating your account…
            </span>
          ) : (
            'Create account'
          )}
        </Button>
      </form>
    </AuthCard>
  )
}
