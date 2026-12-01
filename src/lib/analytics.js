import { site } from '../data/config.js'

/**
 * Conversion tracking. Fires only if the tags were loaded (IDs set in config.js → analytics).
 *   • GTM / dataLayer:  { event: 'lead', form_type }   ← build GA4/Ads tags on this in GTM
 *   • GA4 / Ads (gtag): 'generate_lead' - GA4's recommended lead event name
 *   • Google Ads:       'conversion' to AW-…/<label>, once the Ads "Lead" conversion label is set
 *   • Meta Pixel:       fbq('track', 'Lead')
 */
export function trackLead(formType, extra = {}) {
  if (typeof window === 'undefined') return
  const { googleAdsId, googleAdsLeadLabel } = site.analytics
  try {
    window.dataLayer?.push({ event: 'lead', form_type: formType, ...extra })
    window.gtag?.('event', 'generate_lead', { form_type: formType, ...extra })
    // the "Submit lead forms" conversion, as Google Ads' event snippet sends it (value 1, in rupees)
    if (googleAdsId && googleAdsLeadLabel) window.gtag?.('event', 'conversion', { send_to: `${googleAdsId}/${googleAdsLeadLabel}`, value: 1.0, currency: 'INR' })
    window.fbq?.('track', 'Lead', { content_name: formType })
  } catch {
    /* never let analytics break a form */
  }
}
