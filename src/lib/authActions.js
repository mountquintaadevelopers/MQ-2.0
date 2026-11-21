'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { site } from '../data/config.js'
import { formatPhoneForSaving, isIndianMobile, isValidEmail } from './validation.js'
import { canUseDashboard, createSupabaseServer, homeFor, safeNext, supabaseConfigured } from './supabaseServer.js'

/**
 * Server actions for the staff login pages (views/Login.jsx, Signup.jsx, Account.jsx), used with
 * React's useActionState:  const [state, action, pending] = useActionState(login, {})
 * They return { errors: { field: 'message' } } or { message } to show on the form, and redirect when done.
 * Sign-up ALWAYS creates a client: the role is set only by the database (see the Supabase steps).
 */
const NOT_CONNECTED = { message: 'Supabase isn’t connected yet, so logging in doesn’t work yet.' }

// Supabase error codes → plain words for the form
const AUTH_ERRORS = {
  invalid_credentials: 'Wrong email or password.',
  email_not_confirmed: 'Please confirm your email first - open the link we emailed you.',
  user_already_exists: 'An account with this email already exists. Try logging in.',
  weak_password: 'Please choose a stronger password.',
  over_email_send_rate_limit: 'Too many attempts. Please wait a few minutes and try again.',
  over_request_rate_limit: 'Too many attempts. Please wait a few minutes and try again.',
}
const authMessage = (error) => AUTH_ERRORS[error?.code] || 'Something went wrong. Please try again.'

const text = (formData, key) => String(formData.get(key) || '').trim()

export async function login(_prev, formData) {
  if (!supabaseConfigured) return NOT_CONNECTED
  const email = text(formData, 'email').toLowerCase()
  const password = String(formData.get('password') || '')

  const errors = {}
  if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.'
  if (!password) errors.password = 'Please enter your password.'
  if (Object.keys(errors).length) return { errors }

  const supabase = await createSupabaseServer()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { message: authMessage(error) }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).maybeSingle()
  // ?next= is followed, except a client asking for the dashboard (they would only be sent on to /account)
  const next = safeNext(text(formData, 'next'))
  const goTo = next && (canUseDashboard(profile?.role) || !next.startsWith('/dashboard')) ? next : homeFor(profile?.role)
  redirect(goTo)
}

export async function signup(_prev, formData) {
  if (!supabaseConfigured) return NOT_CONNECTED
  const fullName = text(formData, 'fullName')
  const phone = text(formData, 'phone')
  const email = text(formData, 'email').toLowerCase()
  const password = String(formData.get('password') || '')
  const confirm = String(formData.get('confirm') || '')

  const errors = {}
  if (fullName.length < 2) errors.fullName = 'Please enter your name.'
  if (!isIndianMobile(phone)) errors.phone = 'Enter a valid 10-digit mobile number.'
  if (!isValidEmail(email)) errors.email = 'Please enter a valid email address.'
  if (password.length < 8) errors.password = 'Use at least 8 characters.'
  if (password !== confirm) errors.confirm = 'The passwords don’t match.'
  if (Object.keys(errors).length) return { errors }

  // The confirmation email links back to this site's /auth/callback
  const origin = (await headers()).get('origin') || site.url
  const supabase = await createSupabaseServer()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // name and phone are copied into the profile by the database; any "role" sent here is ignored
    options: { data: { full_name: fullName, phone: formatPhoneForSaving(phone) }, emailRedirectTo: `${origin}/auth/callback` },
  })
  if (error) return { message: authMessage(error) }

  // Email confirmation switched off in Supabase: they are signed in straight away
  if (data.session) redirect('/account')
  return { done: true, email }
}

export async function logout() {
  if (supabaseConfigured) {
    const supabase = await createSupabaseServer()
    await supabase.auth.signOut()
  }
  redirect('/login')
}
