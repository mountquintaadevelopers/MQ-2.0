'use server'

import { createSupabaseAdmin } from './supabaseAdmin.js'
import { formatPhoneForSaving, isValidEmail, isValidPhone, nameProblem } from './validation.js'

/**
 * Saves a website lead in Supabase (the `leads` table) - called by lib/submitLead.js for every form.
 *
 *   await saveLead({ formType, name, phone, email?, city?, budget?, plotId?, date?, visitors?, interest?,
 *                    callback?, company (honeypot), page, landingPage, referrer, utm })
 *     → { ok: true, saved }  |  { ok: false, error: 'invalid' | 'limited' | 'failed', message? }
 *
 * Runs on the server only. The browser can't add leads itself (the table has no insert rule), so this
 * checks everything again: honeypot, name / phone / email, and at most 3 enquiries an hour from the
 * same phone or email. A repeat enquiry is a new row (the dashboard tags it "Repeat").
 * Without Supabase keys (local development) nothing is saved and the form still succeeds.
 */

// the site's form types (LeadModalContext / CtaSection) → the database's lead_source values
const SOURCES = {
  siteVisit: 'site_visit',
  consultation: 'consultation',
  brochure: 'brochure',
  priceSheet: 'price_sheet',
  plotEnquiry: 'plot_enquiry',
  // the chat assistant (context/ChatContext.jsx): phone only, no name - see CHATBOT below
  chatbot: 'chatbot',
  // ('exit_intent' - the old brochure popup, now removed - stays in the database for earlier leads)
}

// The chatbot asks only for a phone number: its leads get this name (leads.name can't be empty), and keep up
// to 900 characters of `interest` - the questions the visitor asked, joined with " | " - instead of 60.
const CHATBOT = { name: 'Chat visitor', interestMax: 900 }
const PER_HOUR = 3
const LIMIT_MESSAGE = 'You’ve already sent us your details a few times in the last hour. Our team will call you soon - or call us directly.'

// trimmed text with a length cap, or null when empty (nobody can send a 1 MB "name")
const clip = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null)

export async function saveLead(input = {}) {
  // Honeypot: real people never fill the hidden "company" field - pretend it worked, save nothing.
  if (input.company) return { ok: true, saved: false }

  const source = SOURCES[input.formType]
  const isChatbot = source === 'chatbot'
  // every form needs a name (2+ characters); only the chatbot may send none
  const name = clip(input.name, 120) || (isChatbot ? CHATBOT.name : null)
  const email = clip(input.email, 200)?.toLowerCase() || null
  // the name: 2–60 characters and no web links (spam bots paste links there) - lib/validation.js → nameProblem
  if (!source || nameProblem(name || '') || !isValidPhone(input.phone || '') || (email && !isValidEmail(email))) {
    return { ok: false, error: 'invalid' }
  }
  const phone = formatPhoneForSaving(input.phone)

  const supabase = createSupabaseAdmin()
  if (!supabase) {
    console.info('[lead] Supabase not connected (set SUPABASE_SECRET_KEY) - not saved:', source, name)
    return { ok: true, saved: false }
  }

  // At most 3 an hour per phone, and per email when one is given
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const recent = (column, value) =>
    supabase.from('leads').select('id', { count: 'exact', head: true }).eq(column, value).gte('created_at', since)
  const counts = await Promise.all([recent('phone', phone), ...(email ? [recent('email', email)] : [])])
  if (counts.some((r) => r.error)) {
    console.error('[lead] limit check failed:', counts.find((r) => r.error).error.message)
    return { ok: false, error: 'failed' }
  }
  if (counts.some((r) => (r.count || 0) >= PER_HOUR)) return { ok: false, error: 'limited', message: LIMIT_MESSAGE }

  const utm = input.utm && typeof input.utm === 'object' ? input.utm : {}
  const { error } = await supabase.from('leads').insert({
    name,
    phone,
    email,
    city: clip(input.city, 100),
    budget: clip(input.budget, 60),
    plot: clip(input.plotId, 40),
    visit_date: /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : null,
    visitors: clip(input.visitors, 10),
    interest: clip(input.interest, isChatbot ? CHATBOT.interestMax : 60),
    callback: typeof input.callback === 'boolean' ? input.callback : null,
    source,
    page_path: clip(input.page, 500),
    landing_page: clip(input.landingPage, 500),
    referrer: clip(input.referrer, 500),
    utm_source: clip(utm.utm_source, 200),
    utm_medium: clip(utm.utm_medium, 200),
    utm_campaign: clip(utm.utm_campaign, 200),
    utm_term: clip(utm.utm_term, 200),
    utm_content: clip(utm.utm_content, 200),
  })
  if (error) {
    console.error('[lead] save failed:', error.message)
    return { ok: false, error: 'failed' }
  }
  return { ok: true, saved: true }
}
