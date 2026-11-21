'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { AuthCard, AuthMessage } from '../components/auth/AuthCard.jsx'
import { Button } from '../components/ui/Button.jsx'
import { FormField } from '../components/ui/FormField.jsx'
import { login } from '../lib/authActions.js'

/**
 * /login - email + password. Staff land on the dashboard, everyone else on /account (lib/authActions.js).
 * `next`: where the person was going before the proxy sent them here. `linkError`: the email link
 * didn't work (/auth/callback sends ?error=link).
 */
export function Login({ next = '', linkError = false, connected = true }) {
  const [state, action, pending] = useActionState(login, {})
  const [values, setValues] = useState({ email: '', password: '' })
  const [showReset, setShowReset] = useState(false)
  const errors = state.errors || {}
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))

  return (
    <AuthCard
      title="Log in"
      description="For the Mount Quintaa team."
      footer={
        <>
          New here?{' '}
          <Link href="/signup" className="auth-inline-link">
            Create an account
          </Link>
        </>
      }
    >
      {!connected && <AuthMessage>Supabase isn’t connected yet, so logging in doesn’t work yet.</AuthMessage>}
      {linkError && <AuthMessage tone="error">That link has expired or was already used. Please log in.</AuthMessage>}
      {/* not connected: the note above already says so - don't repeat it in red */}
      {state.message && connected && <AuthMessage tone="error">{state.message}</AuthMessage>}

      <form action={action} noValidate className="grid gap-4">
        <input type="hidden" name="next" value={next} />
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set('email')}
          error={errors.email}
          required
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
          required
        />
        <div className="auth-forgot">
          <button type="button" className="auth-inline-link" onClick={() => setShowReset((s) => !s)} aria-expanded={showReset}>
            Forgot password?
          </button>
          {showReset && <p className="auth-forgot-note">Ask your admin to reset it for you.</p>}
        </div>
        <Button type="submit" size="lg" variant="olive" className="lf-submit mt-2 w-full" disabled={pending}>
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Logging in…
            </span>
          ) : (
            'Log in'
          )}
        </Button>
      </form>
    </AuthCard>
  )
}
