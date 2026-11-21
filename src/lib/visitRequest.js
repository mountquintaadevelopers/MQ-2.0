/**
 * Remembers, in this browser, that a site visit has been requested - so the form is not offered again:
 * every "Book a site visit" shows the thank-you instead (LeadModalContext, LeadForm).
 * Stored: { name (first name), at (ISO time) }. Safe when storage is blocked (private mode etc.).
 */
const KEY = 'mq_visit_request'

export function getVisitRequest() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

export function saveVisitRequest(name = '') {
  const visit = { name: name.trim().split(/\s+/)[0] || '', at: new Date().toISOString() }
  try {
    localStorage.setItem(KEY, JSON.stringify(visit))
  } catch {
    /* storage unavailable - the thank-you still shows for this visit */
  }
  return visit
}
