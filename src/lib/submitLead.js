import { site } from '../data/config.js'
import { trackLead } from './analytics.js'

/**
 * Send a lead to the configured webhook (Google Apps Script / Zapier / Make / CRM).
 *
 * Payload (JSON):
 *   { formType, name, phone, city?, email?, budget?, date?, visitors?, interest?, callback?, plotId?,
 *     page, utm, submittedAt }
 *
 * Sent as `text/plain` so it is a CORS "simple request" - works with Google Apps Script web
 * apps (parse with JSON.parse(e.postData.contents)) without a preflight. If your CRM needs
 * `application/json`, change the header and make sure it allows CORS.
 *
 * With no webhook configured (local dev) the lead is logged and treated as successful.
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

// Capture UTM params on first load, before the visitor navigates away from the landing URL.
if (typeof window !== 'undefined') readUtm()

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
  const payload = { formType, ...fields, page: window.location.pathname, utm: readUtm(), submittedAt: new Date().toISOString() }

  if (!WEBHOOK) {
    console.info('[lead] No webhook configured (set NEXT_PUBLIC_LEAD_WEBHOOK_URL). Payload:', payload)
    await new Promise((r) => setTimeout(r, 600))
  } else {
    const res = await fetch(WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    })
    if (!res.ok && res.type !== 'opaque') throw new Error(`Lead submission failed (${res.status})`)
  }

  trackLead(formType, fields.budget ? { budget: fields.budget } : {})
  try {
    sessionStorage.setItem('mq_lead_submitted', '1') // suppress exit-intent after a lead
  } catch {
    /* storage unavailable - ignore */
  }
  return { ok: true }
}
