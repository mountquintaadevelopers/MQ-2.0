/**
 * The chat assistant's answers (context/ChatContext.jsx) - built in and free, no AI service.
 * A question is matched by keywords to one of the topics below (or to a plot number), and every answer
 * is written from the site's own facts in config.js, so it stays right when they change. No match →
 * the team's phone number. Small talk (hello, thanks, bye) is answered too, but isn't counted as a
 * question.
 *
 *   answer('What is the price?', { lead: false })
 *     → { msgs: [{ text, actions?, rows? }], counts: true }
 *
 * actions: { label, to } (a page) | { label, href, external? } (call, WhatsApp, maps) | { label, lead } (a form)
 * rows:    [{ label, value }] - a short list under the text (drive times, hospitals…)
 */
import {
  site,
  pricing,
  plots,
  plotStatuses,
  plotCategories,
  plotsRemaining,
  masterPlan,
  nearby,
  faqs,
  fullAddress,
  plotPath,
} from '../data/config.js'
import { directionsUrl, telUrl, whatsappUrl } from './links.js'

const { contact } = site
const { reservation } = pricing
const fmt = (n) => n.toLocaleString('en-IN')
const lcFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)
const faq = (start) => faqs.items.find((f) => f.q.startsWith(start))?.a || ''
const group = (id) => nearby.groups.find((g) => g.id === id)?.items || []
const mins = (t) => (/^\d+ min$/.test(t || '') ? parseInt(t, 10) : null)
// "NH-44 (Bengaluru-Krishnagiri corridor)" → "NH-44", "Thali - scenic hill & valley" → "Thali"
// (a capitalised tail stays: "Bengaluru - Electronic City")
const shortName = (name) => name.replace(/\s*\(.*?\)/, '').replace(/\s+-\s+[a-z].*$/, '')
const timedRows = (id, n, skip = () => false) =>
  group(id)
    .filter((i) => mins(i.time) != null && !skip(i))
    .sort((a, b) => mins(a.time) - mins(b.time))
    .slice(0, n)
    .map((i) => ({ label: shortName(i.name), value: i.time }))

const TOTAL = masterPlan.totalPlots
const ACRES = masterPlan.phaseAcres
const SIZES = plots.map((p) => p.size)
const HOURS = contact.hours.display.replace(/^Visits daily\s*/i, '')
const ADVANCE = `₹${fmt(reservation.advance)}`

/* the buttons under an answer (the first is the main one) */
export const A = {
  visit: { label: 'Book a site visit', lead: 'visit' },
  plots: { label: 'View the plots', to: '/view-plots' },
  call: { label: 'Call us', href: telUrl },
  whatsapp: { label: 'WhatsApp', href: whatsappUrl(), external: true },
  directions: { label: 'Get directions', href: directionsUrl, external: true },
}

/* ── topics: keywords (a word or the start of one; "$" = the whole word only) with weights ── */
const TOPICS = [
  {
    id: 'charges',
    group: 'money',
    kw: [['stamp duty', 4], ['registration charge', 4], ['registration fee', 4], ['hidden', 3], ['extra charge', 4], ['other charge', 4], ['additional', 2], ['corpus', 4], ['maintenance charge', 4], ['gst', 4], ['tax', 2]],
    reply: () => ({ text: faq('What is the price') }),
  },
  {
    id: 'price',
    group: 'money',
    kw: [['price', 3], ['cost', 3], ['rate', 2], ['how much', 3], ['per sq', 2], ['₹', 2], ['lakh', 2], ['lac$', 2], ['crore', 2], ['budget', 2], ['expensive', 3], ['cheap', 3], ['afford', 3], ['value', 1], ['amount', 1], ['offer', 2], ['discount', 3]],
    boost: (t) => (/ price (sheet|list)/.test(t) ? -3 : 0), // that's the brochure topic
    reply: () => ({
      text: `Plots are ₹${pricing.pricePerSqft} per sq ft at the pre-launch rate, before the next price revision. Each plot’s price follows its size - our team can send you the full price sheet.`,
    }),
  },
  {
    id: 'book',
    group: 'money',
    kw: [['booking', 3], ['book$', 2], ['book a plot', 4], ['book the plot', 4], ['reserve', 3], ['reservation', 3], ['advance', 3], ['token', 3], ['block', 2], ['payment', 3], ['pay$', 2], ['paying', 2], ['instal', 3], ['install', 2], ['schedule', 2], ['process', 2], ['procedure', 2], ['steps', 2], ['how to buy', 4], ['how do i buy', 4], ['how can i buy', 4], ['purchase', 2], ['registration', 2], ['register', 2], ['50000', 3], ['50 000', 3], ['50k', 3]],
    reply: () => {
      const later = reservation.steps
        .slice(2)
        .map((s) => `${s.pay.replace(/ of plot value| balance/g, '')} on ${s.when.replace(/^Day/, 'day')}`)
      return {
        text: `Pay a ${ADVANCE} advance to block your plot. Your lawyer gets the documents within 15 days, with nothing to pay meanwhile. Then ${list(later)}, when the plot is registered in your name.`,
        actions: [A.plots],
      }
    },
  },
  {
    id: 'loan',
    group: 'money',
    kw: [['loan', 4], ['bank', 2], ['emi$', 4], ['emis$', 4], ['finance', 3], ['financing', 3], ['mortgage', 4]],
    reply: () => ({ text: `Our team can talk you through loans when they call. ${reservation.flexible}` }),
  },
  {
    id: 'size',
    group: 'plots',
    kw: [['size', 3], ['sq ft', 2], ['sqft', 2], ['square feet', 2], ['square', 1], ['area', 2], ['big', 2], ['large', 1], ['small', 1], ['acre', 2], ['cent$', 2], ['cents$', 2], ['dimension', 3], ['measure', 2]],
    reply: () => ({
      text: `Each Phase 1 plot is about 10,000 sq ft (${fmt(Math.min(...SIZES))}-${fmt(Math.max(...SIZES))} sq ft) - facing north, facing east or in a premium spot. There are ${TOTAL} plots across ${ACRES} acres.`,
      actions: [A.plots],
    }),
  },
  {
    id: 'available',
    group: 'plots',
    // "available" alone is weak ("is water available") - with "plots" it's strong
    kw: [['available', 2], ['availability', 3], ['plots available', 4], ['plots left', 4], ['left$', 2], ['remaining', 3], ['how many plots', 3], ['vacant', 3], ['sold', 2], ['unsold', 3], ['any plots', 3]],
    reply: () => ({
      text: `${plotsRemaining()} of the ${TOTAL} Phase 1 plots are available right now. The plot map shows which ones, with each plot’s size.`,
      actions: [A.plots],
    }),
  },
  {
    id: 'premium',
    group: 'plots',
    kw: [['premium', 3], ['mountain', 3], ['hill view', 3], ['facing', 3], ['north', 2], ['east', 2], ['vastu', 3], ['best plot', 3], ['which plot', 2], ['recommend', 2], ['stream', 2], ['lake side', 3], ['lakeside', 3]],
    reply: () => ({
      text: `Plots face north, face east or sit in premium spots: ${plotCategories.premium.plots.length} are premium and ${plotCategories.mountain.plots.length} look out to the hills. Tap any plot on the map to see its size and what’s around it.`,
      actions: [A.plots],
    }),
  },
  {
    id: 'map',
    group: 'plots',
    kw: [['master plan', 4], ['layout', 3], ['plot map', 4], ['map$', 2], ['see the plots', 3], ['view plots', 3], ['show me', 2]],
    reply: () => ({
      text: `The plot map shows all ${TOTAL} Phase 1 plots - tap one to see its size, status and what’s around it.`,
      actions: [A.plots],
    }),
  },
  {
    id: 'drive',
    group: 'place',
    kw: [['far$', 3], ['distance', 3], ['drive', 3], ['driving', 3], ['how long', 3], ['travel', 2], ['commute', 3], ['hour', 2], ['km$', 2], ['kms$', 2], ['kilomet', 2], ['bangalore', 2], ['bengaluru', 2], ['blr$', 2], ['hosur', 2], ['airport', 3], ['electronic city', 3], ['railway', 3], ['train', 3], ['station', 2], ['bus$', 3], ['highway', 2], ['nh 44', 2], ['nh44', 2], ['reach', 2], ['connectivity', 3]],
    reply: () => ({
      text: 'Usual drive times from the estate:',
      rows: timedRows('travel', 5),
    }),
  },
  {
    id: 'location',
    group: 'place',
    kw: [['where', 2], ['location', 3], ['located', 3], ['address', 3], ['google map', 3], ['directions', 3], ['direction', 3], ['how to reach', 4], ['how to come', 4], ['how do i reach', 4], ['pin', 2], ['which city', 3], ['district', 2], ['tamil nadu', 2], ['veppanapalli', 3], ['shoolagiri', 2], ['krishnagiri', 1]],
    reply: () => ({
      text: `Mount Quintaa is near Veppanapalli in Krishnagiri district, Tamil Nadu - 2 min off NH-44, the Bengaluru-Krishnagiri highway. Address: ${fullAddress()}.`,
      actions: [A.directions],
    }),
  },
  {
    id: 'hospital',
    group: 'place',
    kw: [['hospital', 4], ['clinic', 4], ['medical', 3], ['doctor', 3], ['health', 2], ['emergency', 3], ['ambulance', 3]],
    reply: () => ({
      text: 'The nearest hospital is 2 min away. A few more:',
      rows: timedRows('hospitals', 4, (i) => /^Nearest/.test(i.name)),
    }),
  },
  {
    id: 'school',
    group: 'place',
    kw: [['school', 4], ['college', 3], ['education', 3], ['cbse', 3], ['icse', 3], ['study', 2]],
    reply: () => {
      const named = group('schools').filter((i) => !/^Nearest/.test(i.name))
      const pick = [...named.filter((i) => i.tag), ...named.filter((i) => !i.tag)].slice(0, 4)
      return {
        text: 'The nearest school is 5 min away. Schools around include:',
        rows: pick.map((i) => ({ label: i.name, value: i.tag || '' })),
      }
    },
  },
  {
    id: 'shops',
    group: 'place',
    kw: [['shop', 3], ['supermarket', 3], ['grocer', 3], ['market', 2], ['mall', 3], ['essentials', 2], ['store', 2]],
    reply: () => ({
      text: 'There’s a mini supermarket inside the estate for the basics. Krishnagiri town, 25 min away, has shopping, healthcare and schools, and Hosur is 75 min.',
    }),
  },
  {
    id: 'food',
    group: 'place',
    kw: [['restaurant', 4], ['food', 3], ['eat$', 2], ['eating', 2], ['hotel', 2], ['cafe', 3], ['coffee', 2], ['dining', 3], ['dine', 3], ['starbucks', 3], ['mcdonald', 3], ['kfc', 3]],
    reply: () => ({ text: 'Places to eat nearby:', rows: timedRows('dining', 5) }),
  },
  {
    id: 'tourist',
    group: 'place',
    kw: [['tourist', 4], ['tourism', 4], ['sightseeing', 4], ['places to visit', 5], ['places to see', 5], ['dam$', 3], ['fort', 3], ['trek', 3], ['picnic', 3], ['outing', 3], ['things to do', 4], ['weekend spot', 4]],
    reply: () => ({ text: 'Weekend spots within an hour:', rows: timedRows('weekend', 5) }),
  },
  {
    id: 'nearby',
    group: 'place',
    kw: [['nearby', 2], ['near by', 2], ['surrounding', 2], ['neighbourhood', 2], ['neighborhood', 2], ['around the', 1]],
    reply: () => {
      const find = (id, re) => group(id).find((i) => re.test(i.name))
      const picks = [
        find('hospitals', /^Nearest/),
        find('travel', /^NH-44/),
        find('schools', /^Nearest/),
        find('weekend', /Chinnar/),
        find('travel', /^Krishnagiri/),
      ].filter((i) => i?.time)
      return {
        text: 'There’s a mini supermarket inside the estate. Close by:',
        rows: picks.map((i) => ({ label: shortName(i.name), value: i.time })),
      }
    },
  },
  {
    id: 'amenities',
    group: 'estate',
    kw: [['amenit', 4], ['facilit', 2], ['club', 3], ['pool', 3], ['swim', 3], ['garden', 2], ['gazebo', 3], ['pond', 3], ['kayak', 3], ['turf', 3], ['sport', 2], ['play', 2], ['kids', 2], ['children', 2], ['park$', 2], ['parks$', 2], ['gym', 2], ['cottage', 2], ['resort', 2], ['features', 2], ['whats there', 3], ['what is there', 3]],
    reply: () => ({ text: faq('What is on the estate') }),
  },
  {
    id: 'infra',
    group: 'estate',
    kw: [['water', 3], ['borewell', 3], ['bore well', 3], ['electric', 3], ['power', 3], ['eb$', 2], ['road', 2], ['security', 3], ['gated', 3], ['guard', 3], ['cctv', 3], ['compound', 3], ['fenc', 3], ['drainage', 3], ['street light', 3]],
    reply: () => ({
      text: 'The estate is gated, with internal roads to every plot, a dedicated water tank, power and year-round managed maintenance.',
    }),
  },
  {
    id: 'manage',
    group: 'estate',
    kw: [['managed', 3], ['manage', 2], ['maintenance', 2], ['maintain', 3], ['caretaker', 3], ['farming', 3], ['farm$', 1], ['cultivat', 3], ['crop', 3], ['tree', 2], ['plant', 2], ['mango', 3], ['agricultur', 3], ['organic', 3], ['grow', 2], ['look after', 3], ['looks after', 3]],
    reply: () => ({
      text: 'These are managed farm plots: the estate is looked after all year round, so it stays cared for between your visits. Our team can tell you what’s included for your own plot.',
    }),
  },
  {
    id: 'build',
    group: 'estate',
    kw: [['build', 3], ['construct', 3], ['house', 2], ['villa', 3], ['home$', 1], ['farmhouse', 3], ['farm house', 3], ['architect', 3], ['design', 2]],
    reply: () => ({
      text: 'Yes - you can build your own weekend villa. Once it’s ready, MQ Hospitality can list and run it, sharing the rental income with you, and you block your own dates anytime.',
    }),
  },
  {
    id: 'rental',
    group: 'own',
    kw: [['rent', 3], ['rental', 3], ['income', 3], ['earn', 3], ['hospitality', 3], ['airbnb', 3], ['lease', 3]],
    reply: () => ({ text: faq('How does rental income') }),
  },
  {
    id: 'invest',
    group: 'own',
    kw: [['invest', 3], ['return', 3], ['roi$', 3], ['appreciat', 3], ['resale', 3], ['resell', 3], ['sell', 2], ['profit', 3], ['growth', 2], ['future value', 3]],
    reply: () => ({
      text: `Our team can talk you through the investment side when they call. If you build a villa, MQ Hospitality can also rent it out for you, sharing the income under a written agreement.`,
    }),
  },
  {
    id: 'legal',
    group: 'legal',
    kw: [['rera', 4], ['dtcp', 4], ['approv', 3], ['legal', 3], ['title', 2], ['document', 3], ['patta', 3], ['chitta', 3], ['ec$', 2], ['encumbrance', 3], ['lawyer', 3], ['verify', 2], ['genuine', 3], ['trust', 2], ['fraud', 3], ['scam', 3], ['dispute', 3], ['litigation', 3], ['khata', 3], ['safe', 1]],
    reply: () => ({ text: faq('Is the project') }),
  },
  {
    id: 'nri',
    group: 'legal',
    kw: [['nri', 4], ['oci', 4], ['abroad', 3], ['outside india', 4], ['foreign', 3], ['overseas', 3], ['karnataka', 3], ['other state', 3], ['eligible', 3], ['eligibility', 3], ['who can buy', 4], ['non resident', 4], ['converted', 2], ['conversion', 2]],
    // "can a Bangalore buyer…", "can someone from outside buy…"
    boost: (t) => (/ (buy|purchase|own)/.test(t) && / (bangalore|bengaluru|karnataka|outside|state|abroad|resident)/.test(t) ? 3 : 0),
    reply: () => ({ text: faq('Can Bangalore') }),
  },
  {
    id: 'visit',
    group: 'contact',
    boost: (t) => (/ places to (visit|see)/.test(t) ? -3 : 0), // sightseeing, not a site visit
    kw: [['visit', 3], ['site visit', 4], ['see the land', 4], ['see the plot', 4], ['see the site', 4], ['come and see', 4], ['timing', 3], ['open', 2], ['hours', 2], ['sunday', 3], ['saturday', 3], ['holiday', 2], ['today', 2], ['tomorrow', 3], ['appointment', 3], ['meet', 2]],
    reply: () => ({
      text: `Site visits run daily, ${HOURS}. Leave your details and our team will call to fix a time.`,
      actions: [A.visit],
    }),
  },
  {
    id: 'contact',
    group: 'contact',
    kw: [['contact', 3], ['call', 3], ['phone', 2], ['mobile', 2], ['whatsapp', 4], ['email', 3], ['mail$', 2], ['talk', 3], ['speak', 3], ['agent', 3], ['executive', 3], ['sales', 3], ['human', 3], ['person', 2], ['someone', 2], ['representative', 3], ['office', 2]],
    reply: () => ({
      text: `Call or WhatsApp us on ${contact.phoneDisplay}, or email ${contact.email}.`,
      actions: [A.call, A.whatsapp],
    }),
  },
  {
    id: 'brochure',
    group: 'contact',
    kw: [['brochure', 4], ['catalogue', 4], ['catalog', 4], ['pdf', 3], ['price sheet', 5], ['price list', 5], ['download', 3]],
    reply: () => ({
      text: 'Our team can send you the brochure and price sheet - the master plan, the amenities and every plot’s price.',
    }),
  },
  {
    id: 'about',
    group: 'about',
    kw: [['developer', 3], ['builder', 3], ['company', 3], ['about', 1], ['mount quintaa', 1], ['project', 1], ['overview', 3], ['what is this', 3], ['track record', 3]],
    reply: () => ({
      text: `Mount Quintaa is a managed farm plot community on ${ACRES} acres beside a forest belt near Krishnagiri - for weekend getaways, family time and long-term land ownership. Phase 1 has ${TOTAL} plots of about 10,000 sq ft and twelve amenities.`,
    }),
  },
]

/* ── matching ── */
const clean = (s) => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9₹%+]+/g, ' ').trim()} `

function score(t, topic) {
  let s = topic.boost ? topic.boost(t) : 0
  for (const [k, w] of topic.kw) {
    const whole = k.endsWith('$')
    if (t.includes(` ${whole ? k.slice(0, -1) + ' ' : k}`)) s += w
  }
  return s
}

const GREET = /^ (hi+|hey+|hello+|helo|hai|namaste|namaskara|vanakkam|hola|good (morning|afternoon|evening))( (there|team|sir|madam|all))? $/
const THANKS = /^ (thanks?|thank you|thankyou|thx|ty|ok+|okay|k|cool|nice|great|super|good|fine|got it|alright|sure|perfect)( (so much|very much|a lot|you))? $/
const BYE = /^ (bye|goodbye|good bye|see you|tata|cya)\b/
const PLOT_NO = /\bplots?\s*(?:no\.?|number|num|#)?\s*(\d{1,3})\b|#\s*(\d{1,2})\b/

function plotAnswer(id) {
  const p = plots.find((x) => x.id === String(Number(id)))
  if (!p) return { text: `Phase 1 has plots 1 to ${TOTAL} - which one would you like to know about?`, counts: false }
  const prem = plotCategories.premium.plots.includes(p.id)
  const mtn = plotCategories.mountain.plots.includes(p.id)
  const status = plotStatuses[p.status].label.toLowerCase()
  const parts = [`Plot ${p.id} is ${fmt(p.size)} sq ft and ${status}.`]
  if (prem && mtn) parts.push('It’s a premium plot with a mountain view.')
  else if (prem) parts.push('It’s a premium plot.')
  else if (mtn) parts.push('It has a mountain view.')
  if (p.features?.length) parts.push(`It’s ${list(p.features.map(lcFirst))}.`)
  if (p.status !== 'available') parts.push(`${plotsRemaining()} other plots are still available.`)
  return { text: parts.join(' '), actions: [{ label: `See Plot ${p.id}`, to: plotPath(p) }], counts: true }
}

/** Answer one question. `lead`: the visitor's number is already with the team. */
export function answer(raw, { lead = false } = {}) {
  const t = clean(raw)
  const ranked = TOPICS.map((topic) => ({ topic, s: score(t, topic) }))
    .filter((r) => r.s >= 2)
    .sort((a, b) => b.s - a.s)

  // a particular plot ("plot 23", "#5") - its own answer, plus a strong second topic that it doesn't cover
  const m = raw.toLowerCase().match(PLOT_NO)
  if (m) {
    const first = plotAnswer(m[1] || m[2])
    const extra = ranked.find((r) => r.s >= 3 && r.topic.group !== 'plots')
    return { msgs: [first, ...(extra && first.counts ? [extra.topic.reply()] : [])], counts: first.counts }
  }

  if (ranked.length) {
    const [top] = ranked
    // two questions in one ("price and location") - answer both, if they're about different things
    const second = ranked.find((r) => r.s >= 3 && r.topic.group !== top.topic.group)
    return { msgs: [top.topic.reply(), ...(second && top.s >= 3 ? [second.topic.reply()] : [])], counts: true }
  }

  if (GREET.test(t))
    return { msgs: [{ text: 'Hello! Ask me anything about Mount Quintaa - prices, plot sizes, the location or visits.' }], counts: false }
  if (THANKS.test(t)) return { msgs: [{ text: 'You’re welcome. Anything else you’d like to know?' }], counts: false }
  if (BYE.test(t)) return { msgs: [{ text: `Thanks for stopping by. You can reach us anytime on ${contact.phoneDisplay}.` }], counts: false }

  return {
    msgs: [
      lead
        ? { text: 'I don’t have that answer here - our team will cover it when they call.' }
        : { text: `I don’t have that answer here, but our team does - call ${contact.phoneDisplay} and they’ll help.`, actions: [A.call] },
    ],
    counts: true,
  }
}

/* ── the phone-number step (after two answers) ── */
export const FREE_ANSWERS = 2

export const ASK_PHONE = {
  text: 'Before we go on - may I have your phone number? Our team will call with the price sheet and anything else you need.',
}
export const PHONE_FIRST = { text: 'I’ll answer that as soon as I have your phone number.' }
export const PHONE_INVALID = {
  text: 'That number doesn’t look right. Please enter a 10-digit mobile number, or your +country code if you live abroad.',
}
export const PHONE_DECLINED = {
  text: `No problem. Whenever you’re ready, just type your number - or call us on ${contact.phoneDisplay}.`,
  actions: [A.call],
}
export const PHONE_FAILED = {
  text: `Sorry, that didn’t go through. Please try again, or call us on ${contact.phoneDisplay}.`,
  actions: [A.call],
}
export const phoneThanks = (phone, more) => ({
  text: `Thank you! Our team will call you on ${phone} soon.${more ? '' : ' What else would you like to know?'}`,
})

/** Mostly digits - meant as a phone number (valid or not). `min`: digits needed (fewer once we've asked). */
export const looksLikePhone = (s, min = 7) => {
  const digits = s.replace(/\D/g, '')
  return digits.length >= min && digits.length >= s.replace(/\s/g, '').length * 0.6
}
/** "no", "not now", "later"… - in answer to the number request. */
export const declines = (s) => /^ (no|nope|nah|not now|later|skip|no thanks|dont|i dont|why)\b/.test(clean(s))
