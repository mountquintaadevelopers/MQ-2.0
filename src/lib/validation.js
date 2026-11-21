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

export function validateLead(values, fields) {
  const has = (f) => fields.includes(f)
  const errors = {}
  const phone = normalisePhone(values.phone)

  if ((values.name || '').trim().length < 2) errors.name = 'Please enter your name.'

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
