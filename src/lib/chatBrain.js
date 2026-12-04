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
  progress,
  stay,
  estateAmenities,
  virtualTour,
  whyUs,
  plotFacings,
} from '../data/config.js'
import { directionsUrl, mailUrl, telUrl, whatsappUrl } from './links.js'
import { isValidPhone } from './validation.js'
import { findInBlog } from './chatBlog.js'

const { contact } = site
const { reservation } = pricing
const fmt = (n) => n.toLocaleString('en-IN')
const lcFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)
const faq = (start) => [...faqs.items, ...faqs.extra].find((f) => f.q.startsWith(start))?.a || ''
const group = (id) => nearby.groups.find((g) => g.id === id)?.items || []
// "25 min" → 25; a range "80-100 min" → 80 (its start, for sorting)
const mins = (t) => (/^\d+(-\d+)? min$/.test(t || '') ? parseInt(t, 10) : null)
// "Hosur - commercial & industrial hub" → "Hosur", "Thali - scenic hill & valley" → "Thali"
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

/* words that point at one amenity (names as in config: estateAmenities) */
const AMENITY_WORDS = [
  ['Swimming Pool', ['pool', 'swim']],
  ['Natural Pond', ['pond', 'kayak', 'boat']],
  ['Premium Turf', ['turf', 'sport', 'football', 'cricket']],
  ['Kids’ Play Area', ['kids', 'children', 'play', 'playground']],
  ['Landscaped Gazebo', ['gazebo']],
  ['Fragrance Garden', ['garden', 'fragrance']],
  ['Grand Entrance Arch', ['entrance', 'arch ']],
  ['Signature Roundabout', ['roundabout']],
  ['Clubhouse + Stay', ['club']],
]
const why = (title) => whyUs.items.find((i) => i.title === title)?.description || ''

/* ── topics: keywords (a word or the start of one; "$" = the whole word only) with weights ── */
const TOPICS = [
  {
    id: 'charges',
    group: 'money',
    kw: [['stamp duty', 4], ['registration charge', 4], ['registration fee', 4], ['registration cost', 4], ['registration amount', 4], ['hidden', 3], ['extra charge', 4], ['other charge', 4], ['additional', 2], ['corpus', 4], ['maintenance charge', 4], ['maintenance cost', 4], ['maintenance fee', 4], ['monthly maintenance', 4], ['gst', 4], ['tax', 2]],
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
    kw: [['size', 3], ['sq ft', 2], ['sqft', 2], ['square feet', 2], ['square', 1], ['area', 2], ['big', 2], ['large', 1], ['small', 1], ['acre', 2], ['cent$', 2], ['cents$', 2], ['dimension', 3], ['measure', 2], ['smallest', 4], ['smaller', 3], ['biggest', 4], ['bigger', 3], ['largest', 4], ['minimum', 2], ['maximum', 2]],
    // "smallest plot?" / "biggest plot?" - the available plot that fits
    reply: ({ t = '' } = {}) => {
      const open = plots.filter((p) => p.status === 'available').sort((a, b) => a.size - b.size)
      const small = / (small|minimum|min )/.test(t)
      const big = / (big|large|maximum|max )/.test(t)
      if (open.length && (small || big) && !(small && big)) {
        const p = small ? open[0] : open[open.length - 1]
        return {
          text: `The ${small ? 'smallest' : 'biggest'} available plot is Plot ${p.id}, at ${fmt(p.size)} sq ft. Phase 1 plots run from ${fmt(Math.min(...SIZES))} to ${fmt(Math.max(...SIZES))} sq ft.`,
          actions: [{ label: `See Plot ${p.id}`, to: plotPath(p) }, A.plots],
        }
      }
      return {
        text: `Each Phase 1 plot is about 10,000 sq ft (${fmt(Math.min(...SIZES))}-${fmt(Math.max(...SIZES))} sq ft) - facing north, facing east or in a premium spot. There are ${TOTAL} plots across ${ACRES} acres.`,
        actions: [A.plots],
      }
    },
  },
  {
    id: 'available',
    group: 'plots',
    // "available" alone is weak ("is water available") - with "plots" it's strong
    kw: [['available', 2], ['availability', 3], ['plots available', 4], ['plots left', 4], ['left$', 2], ['remaining', 3], ['how many plots', 3], ['vacant', 3], ['sold', 2], ['unsold', 3], ['any plots', 3], ['open plot', 4]],
    // "pickup available?", "transport available?" - not about plots
    boost: (t) => (/ (pickup|pick up|transport|cab|taxi|vehicle)/.test(t) ? -3 : 0),
    // "which plots are sold?" - name them
    reply: ({ t = '' } = {}) => {
      const ids = (s) => plots.filter((p) => p.status === s).map((p) => p.id)
      const taken = / (sold|reserved|booked|taken|gone) /.test(t) && !/ unsold /.test(t)
      const text = taken
        ? `${plotsRemaining()} of the ${TOTAL} Phase 1 plots are still available. Sold: plots ${list(ids('sold'))}. Reserved: plots ${list(ids('reserved'))}.`
        : `${plotsRemaining()} of the ${TOTAL} Phase 1 plots are available right now. The plot map shows which ones, with each plot’s size.`
      return { text, actions: [A.plots] }
    },
  },
  {
    // "lake side plots", "plots near the park" - from each plot's features in config
    id: 'feature',
    group: 'plots',
    kw: [['lake', 3], ['lake side', 4], ['lakeside', 4], ['lake view', 4], ['stream', 3], ['near park', 4], ['near the park', 4], ['near turf', 4], ['near the turf', 4], ['near bridge', 4], ['near the bridge', 4]],
    reply: ({ t = '' } = {}) => {
      const wanted = [
        [/ lake/, (f) => f === 'Lake-side', 'lake-side'],
        [/ stream/, (f) => f === 'Stream-side', 'stream-side'],
        [/ park/, (f) => f.startsWith('Near Park'), 'near a park'],
        [/ turf/, (f) => f === 'Near turf', 'near the turf'],
        [/ bridge/, (f) => f === 'Near bridge', 'near the bridge'],
      ].filter(([re]) => re.test(t))
      if (!wanted.length) return TOPICS.find((x) => x.id === 'map').reply()
      const lines = wanted.map(([, match, label]) => {
        const ids = plots.filter((p) => p.status === 'available' && p.features?.some(match)).map((p) => p.id)
        return ids.length ? `Available plots ${label}: ${list(ids)}.` : `No plots ${label} are available right now.`
      })
      return { text: `${lines.join(' ')} Tap any plot on the map to see it.`, actions: [A.plots] }
    },
  },
  {
    id: 'premium',
    group: 'plots',
    kw: [['premium', 3], ['mountain', 3], ['hill view', 3], ['facing', 3], ['north', 2], ['east', 2], ['vastu', 3], ['best plot', 3], ['best$', 2], ['best one', 3], ['better', 2], ['good plot', 3], ['which plot', 2], ['recommend', 2]],
    // only plots that are still available; "Of the 22 available plots…" when that was the last question
    reply: ({ prev } = {}) => {
      const open = (ids) => ids.filter((id) => plots.find((p) => p.id === id)?.status === 'available')
      const prem = open(plotCategories.premium.plots)
      const hill = open(plotCategories.mountain.plots)
      const start = prev === 'available' ? `Of the ${plotsRemaining()} available plots, the premium ones are` : 'The available premium plots are'
      const parts = [
        prem.length ? `${start} ${list(prem)}` : 'The premium plots are all taken',
        hill.length ? `plots ${list(hill)} look out to the hills` : 'the hill-view plots are all taken',
      ]
      return { text: `${parts.join(', and ')}. Tap any plot on the map to see its size and what’s around it.`, actions: [A.plots] }
    },
  },
  {
    // "how to choose", "help me pick a plot" - the plot map can filter, sort and compare (config: plotsSection)
    id: 'choose',
    group: 'plots',
    kw: [['choose', 4], ['choosing', 4], ['select', 3], ['pick a plot', 4], ['pick the plot', 4], ['which to pick', 4], ['compare', 4], ['comparison', 4], ['decide', 3], ['confused', 3]],
    reply: () => ({
      text: 'Start with what matters most to you - a hill view, a premium spot, or north or east facing. On the plot map you can filter, sort and compare plots side by side, and a site visit is the best way to decide.',
      actions: [A.plots, A.visit],
    }),
  },
  {
    // "what type of land available", "kind of plots" - what is being sold
    id: 'landtype',
    group: 'plots',
    kw: [['type of land', 5], ['land type', 5], ['kind of land', 5], ['what land', 4], ['type of plot', 5], ['types of plot', 5], ['plot type', 5], ['kind of plot', 5]],
    reply: () => ({
      text: `Managed farm plots - ${TOTAL} plots of about 10,000 sq ft on ${ACRES} acres, facing north, facing east or in a premium spot. ${plotsRemaining()} are available now. Our team confirms each plot’s land classification.`,
      actions: [A.plots],
    }),
  },
  {
    // "north facing?", "vastu" - the three plot types (config: plotFacings); each plot's own facing is still TBC
    id: 'facing',
    group: 'plots',
    kw: [['facing', 4], ['north', 3], ['east', 3], ['vastu', 4]],
    reply: () => ({
      text: `Every Phase 1 plot is about 10,000 sq ft, in three types: ${list(plotFacings.map((f) => f.title.toLowerCase()))}. Our team can tell you the facing of any plot you like.`,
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
    // "how long" is about registration or a stay there, not the drive
    boost: (t) => (/ (regist|stay)/.test(t) ? -3 : 0),
    kw: [['far$', 3], ['nearest town', 4], ['town$', 2], ['distance', 3], ['drive', 3], ['driving', 3], ['how long', 3], ['travel', 2], ['commute', 3], ['hour', 2], ['km$', 2], ['kms$', 2], ['kilomet', 2], ['bangalore', 2], ['bengaluru', 2], ['blr$', 2], ['hosur', 2], ['airport', 3], ['electronic city', 3], ['railway', 3], ['train', 3], ['station', 2], ['bus$', 3], ['highway', 2], ['nh 44', 2], ['nh44', 2], ['reach', 2], ['connectivity', 3]],
    reply: () => ({
      text: 'Usual drive times from the estate:',
      rows: timedRows('travel', 5),
    }),
  },
  {
    id: 'location',
    group: 'place',
    kw: [['where', 2], ['location', 3], ['village', 3], ['chennai', 2], ['located', 3], ['address', 3], ['google map', 3], ['directions', 3], ['direction', 3], ['how to reach', 4], ['how to come', 4], ['how do i reach', 4], ['pin', 2], ['which city', 3], ['district', 2], ['tamil nadu', 2], ['veppanapalli', 3], ['shoolagiri', 2], ['krishnagiri', 1]],
    reply: () => ({
      text: `Mount Quintaa is near Veppanapalli in Krishnagiri district, Tamil Nadu - about 25 min from Krishnagiri town and 30 min from Shoolagiri. Address: ${fullAddress()}.`,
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
    kw: [['tourist', 4], ['tourism', 4], ['sightseeing', 4], ['places to visit', 5], ['places to see', 5], ['dam$', 3], ['dams$', 3], ['fort', 3], ['trek', 3], ['picnic', 3], ['outing', 3], ['things to do', 4], ['weekend spot', 4]],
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
        find('travel', /^Shoolagiri/),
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
    kw: [['amenit', 4], ['facilit', 2], ['club', 3], ['pool', 3], ['swim', 3], ['garden', 2], ['gazebo', 3], ['pond', 3], ['kayak', 3], ['turf', 3], ['sport', 2], ['play', 2], ['kids', 2], ['children', 2], ['park$', 2], ['parks$', 2], ['gym', 2], ['cottage', 2], ['resort', 2], ['features', 2], ['whats there', 3], ['what is there', 3], ['boat', 3], ['football', 3], ['cricket', 3], ['playground', 3], ['fragrance', 3], ['entrance', 3], ['arch$', 3], ['roundabout', 3]],
    // "can I build a pool in my plot?" is about building, not the estate pool
    boost: (t) => (/ (my plot|my own|in my|on my)/.test(t) ? -4 : 0),
    // asked about one or two amenities ("is there a pool?") → their own lines; otherwise the overview
    reply: ({ t = '' } = {}) => {
      const asked = AMENITY_WORDS.filter(([, words]) => words.some((w) => t.includes(` ${w}`)))
        .map(([name]) => estateAmenities.find((a) => a.name === name))
        .filter(Boolean)
      if (!asked.length || asked.length > 2) return { text: faq('What is on the estate') }
      return { text: asked.map((a) => `${a.name}: ${a.text}`).join(' ') }
    },
  },
  {
    // "weekend stay available?", "can we stay overnight" - the clubhouse cottages (config: stay)
    id: 'stay',
    group: 'stay',
    kw: [['stay', 3], ['stays', 3], ['party', 3], ['birthday', 3], ['celebrat', 3], ['wedding', 3], ['function', 3], ['gathering', 3], ['weekend stay', 4], ['overnight', 3], ['accommodation', 3], ['cottage', 3], ['resort stay', 4]],
    reply: () => ({
      text: `${stay.text} The clubhouse is being built - its foundation is already laid.`,
    }),
  },
  {
    // "construction status", "work progress" - the stages in config: progress (newest last)
    id: 'progress',
    group: 'estate',
    // "when will the clubhouse be ready?", "amenities completion" - what's done so far
    boost: (t) => (/ (ready|completion|complete|completed|finish)/.test(t) ? 5 : 0),
    kw: [['construction status', 5], ['progress', 3], ['status', 2], ['current status', 4], ['work status', 4], ['site status', 4], ['updates', 2], ['development', 2], ['work started', 4]],
    reply: () => ({
      text: `${progress.title}: ${list(progress.stages.map((s, i) => (i ? lcFirst(s.title) : s.title)))}.`,
    }),
  },
  {
    id: 'infra',
    group: 'estate',
    kw: [['water', 3], ['borewell', 3], ['bore well', 3], ['electric', 3], ['power', 3], ['eb$', 2], ['road', 2], ['security', 3], ['safe for', 4], ['safety', 3], ['gated', 3], ['guard', 3], ['cctv', 3], ['compound', 3], ['fenc', 3], ['drainage', 3], ['street light', 3]],
    reply: () => ({
      text: 'The estate is gated, with internal roads to every plot, a dedicated water tank, power and year-round managed maintenance.',
    }),
  },
  {
    id: 'manage',
    group: 'estate',
    kw: [['managed', 3], ['manage', 2], ['maintenance', 2], ['maintain', 3], ['caretaker', 3], ['farming', 3], ['farm$', 1], ['cultivat', 3], ['crop', 3], ['tree', 2], ['plant', 2], ['mango', 3], ['agricultur', 2], ['organic', 3], ['grow', 2], ['look after', 3], ['looks after', 3]],
    reply: () => ({
      text: 'These are managed farm plots: the estate is looked after all year round, so it stays cared for between your visits. Our team can tell you what’s included for your own plot.',
    }),
  },
  {
    id: 'build',
    group: 'estate',
    kw: [['build', 3], ['construct', 3], ['house', 2], ['villa$', 3], ['villas$', 3], ['home$', 1], ['farmhouse', 3], ['farm house', 3], ['architect', 3], ['design', 2]],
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
    kw: [['rera', 4], ['dtcp', 4], ['approv', 3], ['legal', 3], ['title', 2], ['document', 3], ['patta', 3], ['chitta', 3], ['ec$', 3], ['encumbrance', 3], ['lawyer', 3], ['verify', 2], ['genuine', 3], ['trust', 2], ['fraud', 3], ['scam', 3], ['dispute', 3], ['litigation', 3], ['khata', 3], ['safe', 1]],
    reply: () => ({ text: faq('Is the project') }),
  },
  {
    id: 'nri',
    group: 'legal',
    kw: [['nri', 4], ['oci', 4], ['abroad', 3], ['outside india', 4], ['foreign', 3], ['overseas', 3], ['karnataka', 3], ['other state', 3], ['eligible', 3], ['eligibility', 3], ['who can buy', 4], ['non resident', 4], ['converted', 2], ['conversion', 2], ['agricultural land', 4], ['land rules', 4], ['non farmer', 4], ['classification', 3]],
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
    // "call me", "call me back" - open the call-back form instead of just showing our number
    id: 'callback',
    group: 'contact',
    kw: [['call me', 5], ['call back', 5], ['callback', 5], ['give me a call', 5], ['ring me', 5], ['contact me', 5]],
    reply: ({ lead } = {}) =>
      lead
        ? { text: 'Our team already has your number and will call you soon.' }
        : { text: 'Sure - leave your number and our team will call you back.', actions: [{ label: 'Request a call back', lead: 'consultation' }, A.call] },
  },
  {
    id: 'contact',
    group: 'contact',
    kw: [['contact', 3], ['call', 3], ['phone', 2], ['your number', 4], ['ur number', 4], ['mobile', 2], ['whatsapp', 4], ['email', 3], ['mail$', 2], ['talk', 3], ['speak', 3], ['agent', 3], ['executive', 3], ['sales', 3], ['human', 3], ['person', 2], ['someone', 2], ['representative', 3], ['office', 3]],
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
    // "virtual tour", "360 view" - the tour if it's set (config: virtualTour), otherwise the coming-soon line
    id: 'tour',
    group: 'tour',
    kw: [['virtual tour', 5], ['360', 4], ['tour$', 3], ['walkthrough', 4], ['video', 2], ['drone', 3]],
    reply: () =>
      virtualTour.embedUrl
        ? { text: 'Take the 360° tour of the estate right here.', actions: [{ label: 'Start the tour', lead: 'tour' }] }
        : { text: virtualTour.fallbackText, actions: [A.visit] },
  },
  {
    id: 'forest',
    group: 'nature',
    kw: [['forest', 4], ['nature', 3], ['greenery', 3], ['green$', 2], ['wildlife', 3], ['peaceful', 3], ['quiet', 3], ['pollution', 3]],
    reply: () => ({ text: why('Forest-side Living') }),
  },
  {
    id: 'community',
    group: 'community',
    kw: [['neighbour$', 4], ['neighbours$', 4], ['neighbor$', 4], ['neighbors$', 4], ['community', 3], ['crowd', 3], ['how many families', 4]],
    reply: () => ({ text: why('A Like-minded Community') }),
  },
  {
    id: 'why',
    group: 'why',
    kw: [['why mount quintaa', 5], ['why should i', 5], ['why buy', 5], ['why choose', 5], ['why this', 4], ['special', 3], ['unique', 3], ['usp$', 4], ['benefit', 3], ['advantage', 3]],
    reply: () => ({
      text: `${whyUs.items.length} reasons: ${list(whyUs.items.map((i, k) => (k ? i.title.toLowerCase() : i.title)))}. You can check every one of them when you visit.`,
      actions: [A.visit],
    }),
  },
  {
    // "any offer?", "why buy now" - the pre-launch benefits (config: pricing.offer)
    id: 'offer',
    group: 'money',
    kw: [['offer', 4], ['pre launch', 4], ['prelaunch', 4], ['early bird', 4], ['why now', 4], ['why buy now', 6], ['discount', 4]],
    reply: () => ({ text: `${pricing.offer.note} Pre-launch benefits: ${list(pricing.offer.why.map(lcFirst))}.` }),
  },
  {
    // "how many days to registration?" - booking → registration (config: pricing.reservation)
    id: 'timeline',
    group: 'money',
    kw: [['how many days', 4], ['timeline', 4], ['registration date', 5], ['75 days', 4]],
    boost: (t) => (/ (how long|how many days|when) .*regist/.test(t) ? 6 : 0),
    reply: () => ({
      text: `It takes ${reservation.totalDays} days from booking to registration: ${ADVANCE} to book, instalments in between, and the plot is registered in your name on day ${reservation.totalDays}.`,
    }),
  },
  {
    id: 'flexible',
    group: 'money',
    kw: [['more time', 4], ['flexib', 4], ['extend', 3], ['extension', 3], ['late payment', 4], ['adjust', 3]],
    reply: () => ({ text: reservation.flexible }),
  },
  {
    id: 'corpus',
    group: 'money',
    kw: [['corpus', 5]],
    reply: () => ({ text: reservation.corpus }),
  },
  {
    // "any brokerage?" - you deal with the developer directly (config: whyUs)
    id: 'broker',
    group: 'broker',
    kw: [['broker', 5], ['brokerage', 5], ['commission', 5], ['middleman', 5], ['direct from', 4]],
    reply: () => ({ text: why('Deal Directly with Developers') }),
  },
  {
    // social profiles - only the ones set in config (site.social; null = hidden)
    id: 'social',
    group: 'social',
    kw: [['instagram', 5], ['insta$', 4], ['facebook', 5], ['fb$', 4], ['youtube', 5], ['social media', 5], ['linkedin', 5]],
    reply: () => {
      const links = Object.entries(site.social)
        .filter(([, url]) => url)
        .map(([name, href]) => ({ label: name === 'youtube' ? 'YouTube' : name[0].toUpperCase() + name.slice(1), href, external: true }))
      return { text: `Follow Mount Quintaa on ${list(links.map((l) => l.label))}.`, actions: links }
    },
  },
  {
    // "company started year", "years of experience", "previous projects" - not on the website yet (PLACEHOLDER:
    // replace this reply with the real facts once the client gives them)
    id: 'history',
    group: 'history',
    kw: [['started', 3], ['establish', 4], ['founded', 4], ['since when', 4], ['which year', 3], ['experience', 4], ['experiance', 4], ['years in', 3], ['how old', 3], ['track record', 4], ['previous project', 4], ['past project', 4], ['other project', 4]],
    // only about the company: "development has started" is the progress topic
    boost: (t) => (/ (company|developer|builder|you|your|business)\b/.test(t) ? 0 : -2),
    reply: ({ lead } = {}) =>
      lead
        ? { text: 'Our team will tell you about the company’s background and past work when they call.' }
        : { text: 'Our team can tell you about the company’s background and past work.', actions: [A.call] },
  },
  {
    // "job vacancies", "how do I apply for a job" - no openings are published, so only the official route
    id: 'careers',
    group: 'careers',
    kw: [['job$', 4], ['jobs$', 4], ['vacanc', 4], ['career', 4], ['hiring', 4], ['recruit', 4], ['openings', 3], ['apply for', 3], ['work with you', 4], ['work for you', 4], ['resume', 4], ['cv$', 4], ['internship', 4]],
    reply: () => ({
      text: `For jobs at Mount Quintaa, please email ${contact.email} - the team can tell you about any openings.`,
      actions: [{ label: 'Email us', href: mailUrl }],
    }),
  },
  {
    // "photos", "gallery" - the gallery page
    id: 'photos',
    group: 'photos',
    kw: [['photo', 4], ['pictures', 4], ['picture', 4], ['pics$', 4], ['images', 3], ['gallery', 4]],
    reply: () => ({ text: 'See photos of the estate in the gallery.', actions: [{ label: 'Open the gallery', to: '/gallery' }] }),
  },
  {
    // "i am interested", "i want to buy a plot" - next step
    id: 'interest',
    group: 'interest',
    kw: [['interested', 4], ['want to buy', 5], ['like to buy', 5], ['buy a plot', 4], ['buy plot', 4], ['want a plot', 4], ['ready to buy', 5]],
    reply: ({ lead } = {}) =>
      lead
        ? { text: 'Great - our team will call you to take it forward. Meanwhile, the plot map shows every plot that’s available.', actions: [A.plots] }
        : { text: 'Great! The best next step is a site visit - or leave your number and our team will call you.', actions: [A.visit, A.plots] },
  },
  {
    // "what is your job", "what can you do", "help"
    id: 'help',
    group: 'help',
    free: true, // not a real question - doesn't count towards the phone-number step
    // "what type of job you do", "what is ur role", "what do u do"
    boost: (t) => (/ ((your|ur) (job|work|role|purpose)|(job|work) (do )?(you|u) do|what (do|can|will|would) (you|u) do)\b/.test(t) ? 5 : 0),
    kw: [['your job', 5], ['what can you do', 5], ['what do you do', 5], ['how can you help', 5], ['what can i ask', 5], ['help$', 2]],
    reply: () => ({
      text: 'I answer questions about Mount Quintaa - prices, plot sizes, location, amenities, booking and site visits. What would you like to know?',
    }),
  },
  {
    id: 'about',
    group: 'about',
    kw: [['developer', 3], ['builder', 3], ['company', 3], ['about', 1], ['mount quintaa', 1], ['project', 1], ['overview', 3], ['what is this', 3]],
    // "company started year", "how old is the company" - the history topic answers those
    boost: (t) => (/ (started|founded|establish|experience|how old|track record|which year|since when)/.test(t) ? -3 : 0),
    reply: () => ({
      text: `Mount Quintaa is a managed farm plot community on ${ACRES} acres beside a forest belt near Krishnagiri - for weekend getaways, family time and long-term land ownership. Phase 1 has ${TOTAL} plots of about 10,000 sq ft and twelve amenities.`,
    }),
  },
]

/* ── matching ── */
const clean = (s) => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9₹%+]+/g, ' ').trim()} `

/* ── spelling mistakes ("prize", "locaton", "amenties") ──
 * Every word in the topics' keywords is a known word. A typed word of 5+ letters that matches no known
 * word is swapped for the known word it is closest to: 1 letter off (5-6 letters) or 2 off (7+),
 * counting a missing, extra, wrong or swapped letter as one. A keyword that is a word start ("amenit")
 * is compared with the same start of the typed word ("amenties" → "amenti"), 1 letter off at most.
 * The first letter must match (people rarely mistype it, and it stops "please" becoming "lease").
 * Equally close → the longer known word wins; a real tie between topics is left as typed, so a guess
 * never picks the wrong topic. */
const KNOWN_WORDS = [
  ...new Map(
    TOPICS.flatMap((tp) =>
      tp.kw.flatMap(([k]) => {
        const parts = k.split(' ')
        // only the last word of a keyword can be a word start; "$" marks a whole word
        return parts.map((p, i) => {
          const word = p.replace('$', '')
          return [word, { word, topic: tp.id, whole: i < parts.length - 1 || p.endsWith('$') }]
        })
      }),
    ),
  ).values(),
].filter((k) => /^[a-z]{4,}$/.test(k.word))

/** How many letters differ: missing, extra, wrong or two swapped (each counts 1). Stops early past `max`. */
function lettersOff(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      rowMin = Math.min(rowMin, d[i][j])
    }
    if (rowMin > max) return max + 1
  }
  return d[a.length][b.length]
}

/* real English words that sit 1-2 letters from a keyword - never "fixed" ("support" isn't "sport").
 * Found by testing ~650 common words; add to this list if a normal word gets a wrong answer. */
const REAL_WORDS = new Set(
  `black broken chicken coast collect compare correct horse layer least leave nearly patient plenty pound profile report score short
  solid stone storm story student support trying vacancies vacancy weather whether`.split(/\s+/),
)

function fixWord(w) {
  if (w.length < 5 || !/^[a-z]+$/.test(w) || REAL_WORDS.has(w)) return w
  if (KNOWN_WORDS.some((k) => (k.whole ? w === k.word : w.startsWith(k.word)))) return w // already matches
  const max = w.length >= 7 ? 2 : 1
  let best = null
  let bestOff = max + 1
  let tie = false
  for (const k of KNOWN_WORDS) {
    if (k.word[0] !== w[0]) continue
    let off = lettersOff(w, k.word, max)
    // a word start: compare it with the typed word's start (one letter shorter for long ones, the same, one longer)
    if (!k.whole && k.word.length >= 5 && w.length > k.word.length) {
      const lens = [k.word.length, k.word.length + 1, ...(k.word.length >= 7 ? [k.word.length - 1] : [])]
      if (lens.some((n) => lettersOff(w.slice(0, n), k.word, 1) <= 1)) off = Math.min(off, 1)
    }
    if (off > max) continue
    // closer wins; equally close → the longer known word wins ("amenit" over "agent" for "amenties")
    if (off < bestOff || (off === bestOff && k.word.length > best.word.length)) [best, bestOff, tie] = [k, off, false]
    else if (off === bestOff && k.word.length === best.word.length && k.topic !== best.topic) tie = true
  }
  return best && !tie ? best.word : w
}

const fixSpelling = (t) => ` ${t.trim().split(' ').map(fixWord).join(' ')} `

function score(t, topic) {
  let s = topic.boost ? topic.boost(t) : 0
  for (const [k, w] of topic.kw) {
    const whole = k.endsWith('$')
    if (t.includes(` ${whole ? k.slice(0, -1) + ' ' : k}`)) s += w
  }
  return s
}

// stretched or cut short too: "hiii", "heyyy", "helllllo", "hel", "hlo", "hellow"
const GREET =
  /^ (h+i+|he+y+|he+l+o*w?|hl+o+|ha+i+|hal+o+|namaste|namaskara|vanakkam|hola|good (morning|afternoon|evening)|gm)( (there|team|sir|madam|all))? $/
const THANKS = /^ ((ok+|okay|k) )?(thanks?|thank you|thankyou|thx|ty|ok+|okay|k|cool|nice|great|super|good|fine|got it|alright|sure|perfect)( (so much|very much|a lot|you))? $/
// "who are you", "are you a bot / human / real person" - checked before the topics ("person" is a contact word)
// "what is your name", "who are you" - just the name, no phone number
const NAME = / (whats your name|what is your name|your name|ur name|may i know your name|who are you|what are you)\b/
// "are you a bot / human?" - says honestly that it's automated
const WHO = / (are you (a |an )?(bot|robot|ai|human|real|person|machine|computer)|is this (a |an )?(bot|robot|ai|human|real person)|am i (talking|chatting) (to|with))\b/
const BYE = /^ (bye|goodbye|good bye|see you|tata|cya|good night|gn)\b/
// "not interested", "no" - checked before the topics ("interested" is a topic word)
const NOPE = /^ (not interested|no thanks|no thank you|nope|no|nah|not now|maybe later)( now)? $/
// "yes", "hmm" - nothing to answer yet
const NUDGE = /^ (yes|yeah|yep|ya|haan|hmm+|hm+|umm+|ok so|so|oh+|ohh+|oh ok|oki+|okie|okey|okk+|ah+|aha|i see|achha|accha)( please)? $/
// "see", "show", "open" right after a plot answer - that plot's page
const SEE = /^ (see|show|show me|open|view|link|see it|show it|open it|view it|go)( (it|that|the plot|this plot|page|the page))? $/
// "the principal's personal number", "an employee's private WhatsApp" - never share; give the official contacts
const PRIVATE =
  / ((personal|private|direct|own) (mobile|phone|number|whatsapp|contact|email|mail)|(principal|owner|ceo|md|director|founder|manager|employee|staff|chairman)s? (s )?(mobile|phone|number|whatsapp|contact|email))/

/* ── things this project doesn't have or the bot knows nothing about ──
 * With one of these in the question, a weak match (score under 4) isn't trusted - "helicopter parking
 * facility" isn't an amenities question - and the bot says it isn't sure. With a strong match it answers
 * and says what it has no details on ("amenities and helicopter parking rules"). */
const UNKNOWN_THINGS = [
  [/ heli(copter|pad)/, 'helicopter parking'],
  [/ lounge/, 'a lounge'],
  [/ admissions?\b/, 'admissions'],
  [/ campus/, 'a campus'],
  [/ hostel/, 'a hostel'],
  [/ casino/, 'a casino'],
  [/ golf/, 'golf'],
  [/ (cinema|theatre|theater)/, 'a cinema'],
  [/ placements?\b/, 'placements'],
]
// people or school words: never a plot question, but no note either ("I have 23 employees; amenities?")
const UNKNOWN_PEOPLE = / (salary|salaries|employees?|students?|principal|teachers?|exams?)\b/
const STRONG = 4

/* "I'm not looking for admission. I want a job." → only the part that's wanted is read
 * (a part with not / don't / never + looking for / interested in / want… is dropped, if anything is left) */
function dropNegated(raw) {
  const parts = raw
    .split(/[.,;!?\n]+|\s+but\s+|\s+instead\s+/i)
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length < 2) return raw
  const NEG = /\b(not|dont|don't|don’t|do not|never|no longer)\b/i
  const WANT = /\b(looking for|interested in|asking about|asking for|want|need|about)\b/i
  const keep = parts.filter((p) => !(NEG.test(p) && WANT.test(p)))
  return keep.length && keep.length < parts.length ? keep.join('. ') : raw
}
// "plot 17", "plot no 17", "#17", and the number first: "17 plot details", "17th plot" (not "2 plots left")
const PLOT_NO = /\bplots?\s*(?:no\.?|number|num|#)?\s*(\d{1,3})\b|#\s*(\d{1,2})\b|\b(\d{1,3})\s*(?:st|nd|rd|th)?\s*plot\b(?!s)/
// just a number ("17") - read as a plot only right after an answer that listed plot numbers
// also with a few words around it: "i want 20", "book 20", "interested in 20", "what about 20", "20 please"
const BARE_NO =
  /^\s*(?:(?:i\s+(?:want|like|need|prefer|choose|will take|ll take|am interested in)|interested in|book|reserve|show(?: me)?|what about|how about|take|give me|select|tell me about)\s+)?(?:the\s+)?(?:no\.?\s*)?#?(\d{1,2})(?:\s+(?:please|pls|plz|one))?\s*[?.!]*\s*$/i
// "i want…", "book…" - the visitor is picking this plot, so say how to reserve it
const WANTS = / (i want|i like|i need|i prefer|i choose|i will take|i ll take|interested|book|reserve|take)\b/
const LISTS_PLOTS = new Set(['premium', 'available', 'choose', 'landtype', 'plot'])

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
/* ── follow-ups ──
 * `memory` (kept by the chat window, cleared on a new chat) holds the last plot and topic:
 *   "plot 7" → "is it available?" / "what's the size?"  → Plot 7's own answer
 *   "price?" → "tell me more"                           → more on the price (MORE below) */
const PLOT_FOLLOW = new Set(['available', 'size', 'premium'])
const MORE_ASK = / (tell me more|more details|more detail|more info|more about it|explain|elaborate|details|what else|go on|continue)\b/
const MORE = {
  price: () => ({ text: faq('What is the price') }),
  charges: () => ({ text: 'The price sheet lists every plot’s price and all charges.', actions: [{ label: 'Get the price sheet', lead: 'priceSheet' }] }),
  book: () => ({ text: `It takes ${reservation.totalDays} days from booking to registration. ${reservation.flexible}` }),
  amenities: () => ({ text: `All ${estateAmenities.length}: ${list(estateAmenities.map((a, i) => (i ? a.name.toLowerCase() : a.name)))}.` }),
  location: () => TOPICS.find((x) => x.id === 'drive').reply(),
  drive: () => TOPICS.find((x) => x.id === 'location').reply(),
  stay: () => ({ text: estateAmenities.find((a) => a.name === 'Clubhouse + Stay')?.text || stay.text }),
}

export function answer(raw, { lead = false, memory = {}, blog = [] } = {}) {
  raw = dropNegated(raw)
  const t = clean(raw)
  if (PRIVATE.test(t))
    return {
      msgs: [
        {
          text: `I can’t share anyone’s personal number. You can reach Mount Quintaa on ${contact.phoneDisplay} (call or WhatsApp) or at ${contact.email}.`,
          actions: [A.call, A.whatsapp],
        },
      ],
      counts: true,
    }
  if (NAME.test(t)) return { msgs: [{ text: 'I’m the Mount Quintaa assistant.' }], counts: false }
  if (WHO.test(t)) return { msgs: [{ text: 'I’m the Mount Quintaa assistant, an automated helper.' }], counts: false }
  if (NOPE.test(t)) return { msgs: [{ text: 'No problem. If you have any other question, I’m here.' }], counts: false }
  if (NUDGE.test(t))
    return { msgs: [{ text: 'What would you like to know? I can help with prices, plot sizes, location, amenities and site visits.' }], counts: false }
  const rank = (text) =>
    TOPICS.map((topic) => ({ topic, s: score(text, topic) }))
      .filter((r) => r.s >= 2)
      .sort((a, b) => b.s - a.s)
  // spelling is only fixed when the question as typed matches nothing, so a correct question never changes
  let ranked = rank(t)
  if (!ranked.length) ranked = rank(fixSpelling(t))

  // out-of-scope subjects: a weak match isn't trusted; a strong one is answered with a note
  const unknown = UNKNOWN_THINGS.filter(([re]) => re.test(t)).map(([, label]) => label)
  if ((unknown.length || UNKNOWN_PEOPLE.test(t)) && (!ranked.length || ranked[0].s < STRONG)) ranked = []
  const note = unknown.length ? [{ text: `I don’t have any details on ${list(unknown)}.` }] : []

  // a particular plot ("plot 23", "#5") - its own answer, plus a strong second topic that it doesn't cover
  const m = raw.toLowerCase().match(PLOT_NO) || (LISTS_PLOTS.has(memory.topic) && raw.match(BARE_NO))
  if (m) {
    const no = m[1] || m[2] || m[3]
    const first = plotAnswer(no)
    if (first.counts) [memory.plot, memory.topic] = [String(Number(no)), 'plot']
    const extra = ranked.find((r) => r.s >= 3 && r.topic.group !== 'plots')
    const picked = plots.find((p) => p.id === String(Number(no)))
    if (WANTS.test(t) && picked?.status === 'available' && extra?.topic.id !== 'book') {
      first.text += ` To reserve it, a ${ADVANCE} advance blocks it in your name.`
      first.actions = [...(first.actions || []), A.visit]
    }
    return { msgs: [first, ...(extra && first.counts ? [extra.topic.reply({ lead, t })] : [])], counts: first.counts }
  }

  // a follow-up about the plot just asked about: "is it available?", "what's the size?", "is this premium?"
  const words = t.trim().split(' ').length
  const refersBack = / (it|its|this|that|the plot|this plot|that plot)\b/.test(t) || (words <= 4 && !/ (plots|sizes) /.test(t))
  if (memory.plot && ranked.length && PLOT_FOLLOW.has(ranked[0].topic.id) && refersBack) {
    memory.topic = 'plot'
    const a = plotAnswer(memory.plot)
    // "is it premium?" about a plot that isn't - say so (the plot answer only mentions it when it is)
    if (ranked[0].topic.id === 'premium' && !plotCategories.premium.plots.includes(memory.plot))
      a.text += ' It isn’t one of the premium plots.'
    return { msgs: [a], counts: true }
  }

  // the published blog (lib/chatBlog.js) - never for out-of-scope subjects ("helicopter parking", "salary").
  // A post that clearly covers the question beats a WEAK match of our own ("how is farmland taxed" isn't
  // the charges topic just because of "tax"): a FAQ with 2+ of the question's words over a weak match, 3+
  // over a middling one; a post summary with 3+ over a weak one. Strong built-in answers always win.
  const fromBlog = !unknown.length && !UNKNOWN_PEOPLE.test(t) ? findInBlog(raw, blog) : null
  const top = ranked.length ? ranked[0].s : 0
  const blogWins =
    !!fromBlog &&
    top > 0 &&
    (fromBlog.faq
      ? fromBlog.share >= 0.75 && ((fromBlog.hits >= 2 && top < STRONG) || (fromBlog.hits >= 3 && top < 6))
      : fromBlog.share >= 0.8 && fromBlog.hits >= 3 && top < STRONG)
  if (blogWins) {
    memory.topic = 'blog'
    return { msgs: [{ text: fromBlog.text }], counts: true }
  }

  if (ranked.length) {
    const [top] = ranked
    const prev = memory.topic // the last question's topic - some answers build on it
    memory.topic = top.topic.id
    // two questions in one ("price and location") - answer both, if they're about different things
    const second = ranked.find((r) => r.s >= 3 && r.topic.group !== top.topic.group)
    const both = second && top.s >= 3
    return {
      msgs: [top.topic.reply({ lead, t, prev }), ...(both ? [second.topic.reply({ lead, t, prev })] : []), ...note],
      counts: !top.topic.free || !!(both && !second.topic.free),
    }
  }

  if (GREET.test(t))
    return { msgs: [{ text: 'Hello! Ask me anything about Mount Quintaa - prices, plot sizes, the location or visits.' }], counts: false }
  if (THANKS.test(t)) return { msgs: [{ text: 'You’re welcome. Anything else you’d like to know?' }], counts: false }
  if (BYE.test(t)) return { msgs: [{ text: `Thanks for stopping by. You can reach us anytime on ${contact.phoneDisplay}.` }], counts: false }

  // "tell me more" - more on the last topic (or the last plot), where there is more to say
  if (MORE_ASK.test(t) || SEE.test(t)) {
    if (memory.topic === 'plot' && memory.plot) {
      const p = plots.find((x) => x.id === memory.plot)
      if (p) return { msgs: [{ text: `Plot ${p.id}’s page shows it on the map with everything around it.`, actions: [{ label: `See Plot ${p.id}`, to: plotPath(p) }] }], counts: true }
    }
    if (MORE[memory.topic]) return { msgs: [MORE[memory.topic]()], counts: true }
    // "details", "plot details" with nothing before it - an overview of the plots
    if (MORE_ASK.test(t)) {
      memory.topic = 'size'
      return { msgs: [TOPICS.find((x) => x.id === 'size').reply({ t: '' }), TOPICS.find((x) => x.id === 'available').reply({ t: '' })], counts: true }
    }
  }

  // nothing of our own - the published blog posts' FAQs and summaries (lib/chatBlog.js), never for
  // out-of-scope subjects ("helicopter parking", "salary")
  if (fromBlog) {
    memory.topic = 'blog'
    return { msgs: [{ text: fromBlog.text }], counts: true }
  }

  return {
    msgs: [
      lead
        ? {
            text: 'I’m not sure about that one - our team will answer it when they call. Meanwhile, I can help with prices, plot sizes, location, amenities, booking and site visits.',
          }
        : {
            text: `I’m not sure about that one. I can help with prices, plot sizes, location, amenities, booking and site visits - or call our team on ${contact.phoneDisplay} for anything else.`,
            actions: [A.call, A.plots],
          },
    ],
    counts: true,
  }
}

/* ── the phone-number step (after two answers) ── */
export const FREE_ANSWERS = 2

/* A lead needs BOTH a name and a phone number. They can come in one message ("Hari 9876543210") or one
 * at a time - the bot asks for whichever is still missing, and only saves the lead once it has both. */
export const ASK_PHONE = {
  text: 'Before we go on - may I have your name and phone number? Our team will call with the price sheet and anything else you need.',
}
export const ASK_NAME = { text: 'Thanks! And your name, please?' }
export const askNumber = (name) => ({ text: `Thanks, ${name}! And your phone number?` })
/** `need`: 'both' | 'name' | 'phone' - what's still missing */
export const phoneFirst = (need) => ({
  text: `I’ll answer that as soon as I have your ${need === 'name' ? 'name' : need === 'phone' ? 'phone number' : 'name and phone number'}.`,
})
export const PHONE_INVALID = {
  text: 'That number doesn’t look right. Please enter a 10-digit mobile number, or your +country code if you live abroad.',
}
export const PHONE_DECLINED = {
  text: `No problem. Whenever you’re ready, just type your name and number - or call us on ${contact.phoneDisplay}.`,
  actions: [A.call],
}
export const PHONE_FAILED = {
  text: `Sorry, that didn’t go through. Please try again, or call us on ${contact.phoneDisplay}.`,
  actions: [A.call],
}
export const phoneThanks = (phone, more, name) => ({
  text: `Thank you${name ? `, ${name}` : ''}! Our team will call you on ${phone} soon.${more ? '' : ' What else would you like to know?'}`,
})

// words that are never a name - small talk, questions, and anything the topics know ("price", "plot")
const NOT_NAME = /^ (hi+|hello|hey|ok|okay|yes|no|thanks?|thank you|sure|fine|good|nice|bye|later|skip)( |$)| (what|how|where|when|why|which|who|is|are|can|do|does|will|price|plot|plots|cost|visit|book|location|amenit)\b/
const NAME_LEAD_IN = /^(?:(?:(?:my|the)\s+)?name\s+is|name\s*[:-]?|i\s*am|i'm|im|this\s+is|it's|its|me)\s+/i

/** Pull a name and/or a phone number out of one message.
 *  → { phone: '98765 43210' | null, badPhone: true when digits were typed but aren't a valid number, name: 'Hari' | null } */
export function readContact(raw = '') {
  const m = raw.match(/\+?\d[\d\s-]{5,}\d/)
  const phone = m && isValidPhone(m[0]) ? m[0].trim() : null
  const badPhone = !!m && !phone
  let rest = (m ? raw.replace(m[0], ' ') : raw)
    .replace(/[,;:.!?()]+/g, ' ')
    .replace(/\b(?:my\s+)?(?:mobile|phone|contact)?\s*(?:number|no)(?:\s+is)?\b/gi, ' ') // "my number is"
    .replace(/\band\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  rest = rest.replace(NAME_LEAD_IN, '').replace(/\s+here$/i, '').trim() // "my name is Hari", "Hari here"
  const words = rest.split(' ').filter(Boolean)
  const looksLikeName =
    /^[a-z][a-z .'-]{1,39}$/i.test(rest) && words.length <= 4 && !NOT_NAME.test(clean(rest)) && !TOPICS.some((tp) => score(clean(rest), tp) >= 3)
  const name = looksLikeName ? words.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') : null
  return { phone, badPhone, name }
}

/** Mostly digits - meant as a phone number (valid or not). `min`: digits needed (fewer once we've asked). */
export const looksLikePhone = (s, min = 7) => {
  const digits = s.replace(/\D/g, '')
  return digits.length >= min && digits.length >= s.replace(/\s/g, '').length * 0.6
}
/** "no", "not now", "later"… - in answer to the number request. */
export const declines = (s) => /^ (no|nope|nah|not now|later|skip|no thanks|dont|i dont|why)\b/.test(clean(s))
