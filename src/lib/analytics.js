/**
 * Conversion tracking. Fires only if the tags were loaded (IDs set in config.js → analytics).
 *   • GTM / dataLayer:  { event: 'lead', form_type }   ← build GA4/Ads tags on this in GTM
 *   • GA4 (gtag):       'generate_lead' - GA4's recommended lead event name
 *   • Meta Pixel:       fbq('track', 'Lead')
 */
export function trackLead(formType, extra = {}) {
  if (typeof window === 'undefined') return
  try {
    window.dataLayer?.push({ event: 'lead', form_type: formType, ...extra })
    window.gtag?.('event', 'generate_lead', { form_type: formType, ...extra })
    window.fbq?.('track', 'Lead', { content_name: formType })
  } catch {
    /* never let analytics break a form */
  }
}
