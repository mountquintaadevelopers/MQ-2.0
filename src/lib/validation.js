/**
 * Form validation shared by every lead form. Returns { field: 'message' } - empty when valid.
 *
 * Phone: Indian mobile numbers (10 digits starting 6-9, optional +91 / 91 / 0 prefix).
 * NRI buyers may enter an international number in +<country code> format.
 */
const IN_MOBILE = /^(?:\+?91|0)?[6-9]\d{9}$/
const INTL = /^\+(?!91)\d{8,15}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const normalisePhone = (v = '') => v.replace(/[\s\-().]/g, '')

/** A phone number the lead forms would accept (Indian mobile, or +country code from abroad). */
export const isValidPhone = (v = '') => {
  const phone = normalisePhone(v)
  return IN_MOBILE.test(phone) || INTL.test(phone)
}

/** A 10-digit Indian mobile (staff sign-up asks for one; +91 / 0 in front is fine). */
export const isIndianMobile = (v = '') => IN_MOBILE.test(normalisePhone(v))

export const isValidEmail = (v = '') => EMAIL.test(v.trim())

/** Phone as it is saved: Indian mobiles as "+91 98765 43210", numbers from abroad as typed ("+447700900123"). */
export const formatPhoneForSaving = (v = '') => {
  const phone = normalisePhone(v)
  if (!IN_MOBILE.test(phone)) return phone
  const digits = phone.slice(-10)
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
}

/* ── Names: what spam bots paste into the Name box (web links, very long text) is refused ── */

export const NAME_MAX = 60
// a web address anywhere in the text: "http://", "https://", "www.", "://", or "something.com" / ".in" / ".xyz"…
const LINK_IN_TEXT = /(https?:\/\/|:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|in|io|co|xyz|info|biz|ru|top|site|online|link|me|app|ly)\b)/i

/**
 * What's wrong with a name, or null when it's fine. Shared by the forms (LeadForm, via validateLead) and the
 * server (lib/leadActions.js), so a bot that skips the form is refused too. "Sanjay & Lakshmi", "Ravi K."
 * and "Dr. S. Rao" all pass.
 */
export function nameProblem(value = '') {
  const name = String(value).trim()
  if (name.length < 2) return 'Please enter your name.'
  if (LINK_IN_TEXT.test(name)) return 'Please enter just your name – no web links.'
  if (name.length > NAME_MAX) return `Please keep your name under ${NAME_MAX} characters.`
  return null
}

export function validateLead(values, fields) {
  const has = (f) => fields.includes(f)
  const errors = {}
  const phone = normalisePhone(values.phone)

  const badName = nameProblem(values.name)
  if (badName) errors.name = badName

  if (!phone) errors.phone = 'Please enter your phone number.'
  else if (!IN_MOBILE.test(phone) && !INTL.test(phone))
    errors.phone = 'Enter a valid 10-digit Indian mobile number (or +country code if you live abroad).'

  const email = (values.email || '').trim()
  if (email && !EMAIL.test(email)) errors.email = 'Please enter a valid email address.'

  if (has('city') && (values.city || '').trim().length < 2) errors.city = 'Please enter your city.'

  if (has('budget') && !values.budget) errors.budget = 'Please choose a budget range.'

  if (has('date') && values.date) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (new Date(`${values.date}T00:00:00`) < today) errors.date = 'Please choose today or a future date.'
  }
  return errors
}
