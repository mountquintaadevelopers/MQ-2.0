import { site } from '../data/config.js'
import { trackLead } from './analytics.js'
import { saveLead } from './leadActions.js'

/**
 * Send a lead: first saved in Supabase for the Leads dashboard (lib/leadActions.js, on the server),
 * then a copy to the configured webhook (Google Apps Script / Zapier / Make / CRM).
 *
 * Payload (JSON):
 *   { formType, name, phone, city?, email?, budget?, date?, visitors?, interest?, callback?, plotId?,
 *     page, landingPage, referrer, utm, submittedAt }
 *
 * Sent as `text/plain` so it is a CORS "simple request" - works with Google Apps Script web
 * apps (parse with JSON.parse(e.postData.contents)) without a preflight. If your CRM needs
 * `application/json`, change the header and make sure it allows CORS.
 *
 * With neither Supabase nor a webhook configured (local dev) the lead is logged and treated as
 * successful. Once Supabase has saved it, a failed webhook copy no longer fails the form.
 * Too many enquiries in an hour → an Error with `userTitle` / `userMessage` for the form to show.
 * On success, GA4 / GTM / Meta Pixel lead events fire (see lib/analytics.js).
 */
const WEBHOOK = process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL || site.leads.webhookUrl
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']

function readUtm() {
  try {
    const params = new URLSearchParams(window.location.search)
    const utm = {}
    for (const key of UTM_KEYS) {
      const v = params.get(key)
      if (v) utm[key] = v
    }
    // Persist first-touch UTM for the session so it survives in-site navigation.
    if (Object.keys(utm).length) {
      sessionStorage.setItem('mq_utm', JSON.stringify(utm))
      return utm
    }
    return JSON.parse(sessionStorage.getItem('mq_utm') || '{}')
  } catch {
    return {}
  }
}

/** The visit's first page and where the visitor came from - kept for the whole visit (sessionStorage). */
function readVisit() {
  try {
    const saved = sessionStorage.getItem('mq_visit')
    if (saved) return JSON.parse(saved)
    // only another site counts as "came from" (a click between our own pages doesn't)
    let referrer = ''
    try {
      if (document.referrer && new URL(document.referrer).host !== window.location.host) referrer = document.referrer
    } catch {
      /* not a valid URL - ignore */
    }
    const visit = { landingPage: window.location.pathname + window.location.search, referrer }
    sessionStorage.setItem('mq_visit', JSON.stringify(visit))
    return visit
  } catch {
    return {}
  }
}

// Capture UTM params, the landing page and the referrer on first load, before the visitor navigates away.
if (typeof window !== 'undefined') {
  readUtm()
  readVisit()
}

export const hasSubmittedLead = () => {
  try {
    return sessionStorage.getItem('mq_lead_submitted') === '1'
  } catch {
    return false
  }
}

export async function submitLead(formType, data) {
  // Honeypot: real people never fill the hidden "company" field.
  if (data.company) return { ok: true }

  const { company: _honeypot, ...fields } = data
  const payload = {
    formType,
    ...fields,
    page: window.location.pathname,
    ...readVisit(),
    utm: readUtm(),
    submittedAt: new Date().toISOString(),
  }

  // 1. Supabase - the dashboard's record
  const result = await saveLead(payload)
  if (!result.ok) {
    const err = new Error(`Lead not saved (${result.error})`)
    if (result.error === 'limited') {
      err.userTitle = 'We already have your details'
      err.userMessage = result.message
    }
    throw err
  }

  // 2. The webhook copy (Google Sheet / CRM)
  if (!WEBHOOK) {
    if (!result.saved) {
      console.info('[lead] Neither Supabase nor a webhook is configured. Payload:', payload)
      await new Promise((r) => setTimeout(r, 600))
    }
  } else {
    try {
      const res = await fetch(WEBHOOK, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      })
      if (!res.ok && res.type !== 'opaque') throw new Error(`Lead submission failed (${res.status})`)
    } catch (err) {
      // already in Supabase: the visitor's enquiry is safe, so don't show them an error
      if (!result.saved) throw err
      console.warn('[lead] Saved in Supabase, but the webhook copy failed:', err)
    }
  }

  trackLead(formType, fields.budget ? { budget: fields.budget } : {})
  try {
    sessionStorage.setItem('mq_lead_submitted', '1') // suppress exit-intent after a lead
  } catch {
    /* storage unavailable - ignore */
  }
  return { ok: true }
}
