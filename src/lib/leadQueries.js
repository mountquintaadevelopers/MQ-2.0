/**
 * Everything the Leads dashboard shares between the browser (views/DashboardLeads.jsx and
 * components/dashboard/*) and the server (the CSV export, app/dashboard/leads/export/route.js):
 * the status / source lists, the date ranges in the business time zone, the URL filters, and how a
 * Supabase query is filtered. No React here, so both sides can import it.
 *
 *   const filters = readLeadFilters(searchParams)        // ?range=7d&status=new&q=ravi&page=2…
 *   let query = supabase.from('leads').select('*')
 *   query = applyLeadFilters(query, filters)
 */

export const BUSINESS_TZ = 'Asia/Kolkata'
const BUSINESS_OFFSET = '+05:30' // India has no daylight saving, so the offset never changes
export const PAGE_SIZE = 25

export const LEAD_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'converted', label: 'Converted' },
  { value: 'rejected', label: 'Rejected' },
]
// one per form on the site (lib/leadActions.js)
export const LEAD_SOURCES = [
  { value: 'site_visit', label: 'Site visit' },
  { value: 'consultation', label: 'Consultation' },
  { value: 'brochure', label: 'Brochure' },
  { value: 'price_sheet', label: 'Price sheet' },
  { value: 'plot_enquiry', label: 'Plot enquiry' },
  { value: 'exit_intent', label: 'Brochure popup' },
  // a website sign-up (added by the database - supabase/migrations/007_signup_leads.sql)
  { value: 'signup', label: 'Sign-up' },
  // the chat assistant (phone only - saved as "Chat visitor"; supabase/migrations/008_chatbot_lead_source.sql)
  { value: 'chatbot', label: 'Chatbot' },
]
export const RANGES = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today', days: 1 },
  { value: '3d', label: '3 days', days: 3 },
  { value: '7d', label: '7 days', days: 7 },
  { value: '15d', label: '15 days', days: 15 },
  { value: '30d', label: '30 days', days: 30 },
  { value: 'custom', label: 'Custom' },
]

const labelOf = (list, value) => list.find((x) => x.value === value)?.label || value || ''
export const statusLabel = (value) => labelOf(LEAD_STATUSES, value)
export const sourceLabel = (value) => labelOf(LEAD_SOURCES, value)

/* ── Dates in the business time zone ("YYYY-MM-DD" strings for days) ── */

/** The calendar day of a moment, in India: "2026-11-21". */
export const businessDate = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: BUSINESS_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

/** A day ± n days ("2026-11-21", -2 → "2026-11-19"). */
export const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** The moment a business day starts (midnight in India), as an ISO timestamp. */
export const dayStart = (day) => new Date(`${day}T00:00:00${BUSINESS_OFFSET}`).toISOString()

/** First and last day of the chosen range (null = no limit). "3 days" = today and the 2 days before. */
export function rangeDays({ range, from, to }, today = businessDate()) {
  if (range === 'custom') return from ? { fromDay: from, toDay: to && to >= from ? to : from } : { fromDay: null, toDay: null }
  const days = RANGES.find((r) => r.value === range)?.days
  return days ? { fromDay: addDays(today, -(days - 1)), toDay: today } : { fromDay: null, toDay: null }
}

/** The range as timestamps for the database: created_at >= fromTs and < toTs. */
export function rangeTimestamps(filters) {
  const { fromDay, toDay } = rangeDays(filters)
  return { fromDay, toDay, fromTs: fromDay ? dayStart(fromDay) : null, toTs: toDay ? dayStart(addDays(toDay, 1)) : null }
}

/* ── Filters in the URL ── */

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Filters from the URL (anything unknown falls back to the default, so a bad link can't break the page). */
export function readLeadFilters(params) {
  const get = (key) => params.get(key) || ''
  const range = RANGES.some((r) => r.value === get('range')) ? get('range') : 'all'
  return {
    range,
    from: DAY.test(get('from')) ? get('from') : '',
    to: DAY.test(get('to')) ? get('to') : '',
    status: LEAD_STATUSES.some((s) => s.value === get('status')) ? get('status') : '',
    source: LEAD_SOURCES.some((s) => s.value === get('source')) ? get('source') : '',
    q: get('q').slice(0, 100),
    archived: get('view') === 'archived',
    page: Math.max(1, parseInt(get('page'), 10) || 1),
  }
}

/** The search box → one "or" filter: name or email contains it, or the phone's digits contain its digits
    (so "98765 43" and "9876543" both find +91 98765 43210). Characters with a meaning in the filter are dropped. */
function searchFilter(q) {
  const text = (q || '').replace(/[,()"\\:*%]/g, ' ').replace(/\s+/g, ' ').trim()
  if (!text) return null
  const parts = [`name.ilike."*${text}*"`, `email.ilike."*${text}*"`]
  const digits = text.replace(/\D/g, '')
  if (digits.length >= 3) parts.push(`phone_digits.like.*${digits}*`)
  return parts.join(',')
}

/**
 * Adds the filters to a Supabase query on `leads`. `withStatus: false` leaves the status out (the
 * stats count every status). Archived leads only in the "Archived" view (the database hides them
 * from managers anyway).
 */
export function applyLeadFilters(query, filters, { withStatus = true } = {}) {
  const { fromTs, toTs } = rangeTimestamps(filters)
  if (fromTs) query = query.gte('created_at', fromTs)
  if (toTs) query = query.lt('created_at', toTs)
  if (withStatus && filters.status) query = query.eq('status', filters.status)
  if (filters.source) query = query.eq('source', filters.source)
  query = filters.archived ? query.not('archived_at', 'is', null) : query.is('archived_at', null)
  const search = searchFilter(filters.q)
  if (search) query = query.or(search)
  return query
}

/* ── Display ── */

const dateTimeFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: BUSINESS_TZ,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})
/** "21 Nov 2026, 4:05 pm" (India time). */
export const formatDateTime = (iso) => (iso ? dateTimeFormat.format(new Date(iso)) : '')

/** A day string as "21 Nov" (or "21 Nov 2026" with `year`). */
export const formatDay = (day, { year = false } = {}) =>
  day
    ? new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).format(
        new Date(`${day}T00:00:00Z`)
      )
    : ''

/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago", then the date. */
export function timeAgo(iso, now = Date.now()) {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.floor(hours / 24)
  if (days === 1) return 'yesterday'
  if (days < 7) return `${days} days ago`
  return formatDay(businessDate(new Date(iso)), { year: true })
}

/** The follow-up tag on a row: "Overdue", "Due today" or "Follow up 24 Nov" - only while the status is Follow-up. */
export function followUpTag(lead, today = businessDate()) {
  if (lead.status !== 'follow_up' || !lead.follow_up_on) return null
  if (lead.follow_up_on < today) return { tone: 'overdue', label: 'Overdue' }
  if (lead.follow_up_on === today) return { tone: 'due', label: 'Due today' }
  return { tone: 'later', label: `Follow up ${formatDay(lead.follow_up_on)}` }
}

/** Phone → digits for links: "+91 98765 43210" → "919876543210". */
export const phoneDigits = (phone) => (phone || '').replace(/\D/g, '')

/**
 * "Repeat" leads on a page: the same phone or email as an EARLIER lead. Returns a Set of their ids.
 * One look-up for all the page's phones and emails.
 */
export async function findRepeatIds(supabase, rows) {
  if (!rows.length) return new Set()
  const phones = [...new Set(rows.map((r) => r.phone).filter(Boolean))]
  const emails = [...new Set(rows.map((r) => r.email).filter(Boolean))]
  const pick = 'id, phone, email, created_at'
  const [byPhone, byEmail] = await Promise.all([
    supabase.from('leads').select(pick).in('phone', phones),
    emails.length ? supabase.from('leads').select(pick).in('email', emails) : { data: [] },
  ])
  const others = [...(byPhone.data || []), ...(byEmail.data || [])]
  return new Set(
    rows
      .filter((row) =>
        others.some((o) => o.id !== row.id && o.created_at < row.created_at && (o.phone === row.phone || (row.email && o.email === row.email)))
      )
      .map((row) => row.id)
  )
}
