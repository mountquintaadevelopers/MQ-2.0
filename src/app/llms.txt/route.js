import { estateAmenities, faqs, masterPlan, plots, plotsRemaining, pricing, site } from '@/data/config.js'
import { pseoDrive, pseoPages } from '@/data/pseo/build.js'

/**
 * /llms.txt - a plain summary of Mount Quintaa for AI assistants and answer engines (ChatGPT, Perplexity, Gemini,
 * Google's AI answers): what it is, where, the price, the drive from each side of Bangalore, how buying works, the
 * common questions with the site's own answers, and the main pages. Markdown, as the llms.txt convention asks.
 * Every fact comes from data/config.js and the farmland data, so it always says what the pages say. Built once
 * at build time.
 */
export const dynamic = 'force-static'

const URL = site.url
const fmt = (n) => n.toLocaleString('en-IN')
const lakh = (rupees) => `₹${(rupees / 1e5).toFixed(1).replace(/\.0$/, '')} lakh`

export function GET() {
  const { contact } = site
  const rate = pricing.pricePerSqft
  const sizes = plots.map((p) => p.size)
  const min = Math.min(...sizes)
  const max = Math.max(...sizes)
  const d = pseoDrive
  const live = (kinds) => pseoPages.filter((p) => kinds.includes(p.kind) && !p.noindex)
  const link = (p) => `- [${p.h1}](${URL}${p.path})`
  const focus = ['sarjapur-road', 'whitefield', 'electronic-city', 'attibele']
  const hours = contact.hours.display.replace(/^Visits daily\s*/i, '').replace('AM-', 'AM - ')

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.name} sells managed farm plots near Bangalore and Hosur: ${masterPlan.totalPlots} plots of about 10,000 sq ft (${fmt(min)}-${fmt(max)} sq ft) across ${masterPlan.phaseAcres} acres in a gated estate beside a forest belt near Veppanapalli, Krishnagiri district, Tamil Nadu. Pre-launch price ₹${rate} per sq ft.`,
    '',
    '## Key facts',
    `- Location: Nirmalvadi, near Veppanapalli, Krishnagiri district, Tamil Nadu - about ${d.estate.krishnagiri} from Krishnagiri town, ${d.estate.shoolagiri} from Shoolagiri (on NH-44) and ${d.estate.hosur} from Hosur. It is not on NH-44.`,
    `- Plots: ${masterPlan.totalPlots} in Phase 1, ${fmt(min)}-${fmt(max)} sq ft each; ${plotsRemaining()} available now. North-facing, east-facing, premium and mountain-view plots.`,
    `- Price: ₹${rate} per sq ft (pre-launch) - about ${lakh(min * rate)} for the smallest plot to about ${lakh(max * rate)} for the largest, before stamp duty and registration (Tamil Nadu rules).`,
    `- Buying: a ₹${fmt(pricing.reservation.advance)} booking amount blocks a plot; within 15 days the buyer's lawyer gets the documents, and nothing more is paid until they are cleared; the plot is registered in the buyer's name on day ${pricing.reservation.totalDays}.`,
    `- On the estate: ${estateAmenities.map((a) => a.name).join(', ')}.`,
    `- Rental income: once a villa is built, MQ Hospitality can list and run it and share the rental income under a written agreement; owners block their own dates.`,
    `- Site visits: every day, ${hours}, with free pickup on request.`,
    `- Contact: phone and WhatsApp ${contact.phoneDisplay}, email ${contact.email}.`,
    '',
    '## The drive from Bangalore',
    'Saturday-morning drive times to Shoolagiri; the estate is about ' + d.estate.shoolagiri + ' on from there.',
    ...d.sides.map((s) => `- From the ${s.name} side: ${s.min} min${s.via ? ` via ${s.via}` : ''}${s.later ? ` (about ${s.later} min once the STRR opens)` : ''}.`),
    `- From Sarjapur Road: by the Sarjapur-Attibele road to Attibele, then ${d.attibele} min to Shoolagiri.`,
    `- From Hosur: ${d.estate.hosur} to the estate, via Bagalur and Berigai.`,
    `- From Whitefield, Google Maps goes via Sarjapur, Bagalur and the Bagalur-Berigai road to Veppanapalli.`,
    `- Shoolagiri to the estate: about ${d.estate.shoolagiri}.`,
    '',
    '## Common questions',
    ...faqs.items.flatMap((f) => [`### ${f.q}`, f.a, '']),
    '## Main pages',
    `- [Home](${URL}/): the estate, amenities, payment plan, site walk and FAQ`,
    `- [View plots](${URL}/view-plots): every plot on the master plan, with its size and availability`,
    `- [About](${URL}/about): the land, Phase 1 and how buying a plot works`,
    `- [Amenities](${URL}/amenities): the clubhouse, pool, pond and the rest of the estate`,
    `- [Contact](${URL}/contact): phone, WhatsApp, email, office hours and directions`,
    `- [Farmland near Bangalore](${URL}/farmland): farm plots near Bangalore, by area and by search`,
    '',
    '## Farmland by area',
    ...live(['area', 'corridor']).map(link),
    ...live(['route']).map(link),
    ...live(['nearme']).map(link),
    '',
    '## Towns around the estate (Krishnagiri and Hosur sides, Kolar district)',
    ...live(['locality', 'workplace']).filter((p) => p.town).map(link),
    '',
    '## Near tech parks, schools and landmarks (Sarjapur Road, Whitefield, Electronic City, Attibele)',
    ...live(['landmark', 'workplace'])
      .filter((p) => focus.includes(p.area))
      .map(link),
    '',
    '## Optional',
    `- [Privacy policy](${URL}/privacy-policy)`,
    `- [Terms and conditions](${URL}/terms)`,
    '',
  ]
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
