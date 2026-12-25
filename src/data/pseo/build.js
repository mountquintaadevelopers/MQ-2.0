/**
 * Programmatic SEO (pSEO) pages - built at build time from ./source.json (the research file: meta
 * titles per search intent, Bangalore area profiles, sub-localities, employers, search keywords and
 * the Sarjapur area map) and the estate's own facts in ../config.js.
 *
 * SERVER ONLY: imported by the routes, the metadata helpers (components/seo/head.js) and the sitemap -
 * never by a client component, so none of this ships in the browser's JavaScript.
 *
 *   /farmland                 the hub - every page below, grouped
 *   /farmland/<keyword>       one page per meta title (search intent), plus the site-visit page
 *   /farmland-near/<place>    Bangalore areas, Sarjapur Road, sub-localities, localities, tech parks,
 *                             and the two routes from the keyword list (Hosur Road / NH-44, the STRR)
 *
 * Rules:
 *  • Every number shown comes from the JSON or config.js; km are never shown (minutes only).
 *  • Research notes that aren't public copy (fit scores, "no clean source", message angles, buyer
 *    profiles) steer the wording (copy.js) and the order of pages, but are never printed.
 *  • The same place in several sheets is one page (e.g. "Hoodi / ITPL" + the "ITPB / ITPL" employers,
 *    "Hosur (TN)" + "Hosur (Tamil Nadu)"); schools, hospitals, tech parks, homes and spots are attached to
 *    every place their note names.
 *  • A place page with fewer than MIN_FACTS facts of its own is built but kept out of Google (noindex)
 *    and the sitemap - thin near-copies would count against the whole site. Add facts for it in the
 *    JSON and it goes live on the next build.
 */
import source from './source.json' with { type: 'json' }
// the homes in the Sarjapur area map, checked against public listings (and the Sarjapur Road facts, with
// their sources) - see research.json → "about"
import verified from './research.json' with { type: 'json' }
import { AREA_COPY, EXTRA_META_TITLES, INTENT_COPY, INTENT_DEFAULTS, PLACE_FAQS, PLACE_TITLES, TITLE_FIXES, TOWN_DRIVE } from './copy.js'
import { LANDMARKS } from './landmarks.js'
import { pack } from '../../lib/footerPack.js'
import { MERGED } from './merged.js'
import {
  estateAmenities,
  faqs,
  masterPlan,
  nearby,
  pages,
  plotCategories,
  plots,
  plotsRemaining,
  pricing,
  site,
} from '../config.js'

const MIN_FACTS = 3
const HUB = '/farmland'
const HUB_LABEL = 'Farmland near Bangalore'

const S = source.sources
const research = S.area_research.sheets
const sarjapur = S.sarjapur_area_map.sheets

/* ───────────────────────── helpers ───────────────────────── */
const fmt = (n) => n.toLocaleString('en-IN')
const lakh = (rupees) => `₹${(rupees / 1e5).toFixed(1).replace(/\.0$/, '')} lakh`
const ucFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const lcFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)
const nums = (s) => (String(s).match(/\d[\d,]*/g) || []).map((x) => +x.replace(/,/g, ''))
export const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’'().]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
/** Research text → public text: ₹ for Rs, "about" for ~, "years" for yrs, no "->". */
const clean = (s) =>
  String(s ?? '')
    .replace(/\bRs\.?\s?/g, '₹')
    .replace(/~\s?/g, 'about ')
    .replace(/\byrs\b/g, 'years')
    .replace(/\bavg\b/g, 'average')
    .replace(/\s*->\s*/g, ' to ')
    .replace(/\s*\(?(?:~|about\s*)?[\d.]+\s*km\)?,?/gi, '') // minutes only on this site, never km
    .replace(/\s*&\s*/g, ' & ')
    .replace(/\s+/g, ' ')
    .trim()
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
/** A place name inside a title: "the Outer Ring Road tech parks" → "the Outer Ring Road Tech Parks" (small words stay lower case). */
const titleCase = (s) => s.replace(/\b([a-z])([a-z]*)/g, (w, a, b) => (/^(and|the|of|on|near)$/.test(w) ? w : a.toUpperCase() + b))
/** The longest of the options that fits in Google's results (about 65 characters for a title). */
const fitting = (options, max) => options.find((o) => o.length <= max) || options[options.length - 1]
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/* ───────────────────────── the estate's facts (config.js) ───────────────────────── */
const faqA = (start) => [...faqs.items, ...faqs.extra].find((f) => f.q.startsWith(start))?.a || ''
const group = (id) => nearby.groups.find((g) => g.id === id)?.items || []
const timeOf = (re) => nearby.groups.flatMap((g) => g.items).find((i) => re.test(i.name))?.time
const isTimed = (i) => /^\d+(-\d+)? min$/.test(i.time || '') // "25 min" or a range, "80-100 min"
const shortName = (name) => name.replace(/\s*\(.*?\)/, '').replace(/\s+-\s+[a-z].*$/, '')

const RATE = pricing.pricePerSqft
const SIZES = plots.map((p) => p.size)
const MIN = Math.min(...SIZES)
const MAX = Math.max(...SIZES)
const UNDER50 = plots.filter((p) => p.size * RATE < 5e6)
const UNDER50_MAX = Math.max(...UNDER50.map((p) => p.size))
const TOTAL = masterPlan.totalPlots
const ACRES = masterPlan.phaseAcres
const AVAIL = plotsRemaining()
const ADVANCE = `₹${fmt(pricing.reservation.advance)}`
const HOURS = site.contact.hours.display.replace(/^Visits daily\s*/i, '')
/* where the estate is: near Veppanapalli - about T.shoolagiri from Shoolagiri (on NH-44) and T.krishnagiri from
   Krishnagiri town (owner-confirmed, 2 Dec 2026). It is NOT next to NH-44 - never say "off NH-44". */
const T = {
  hosur: timeOf(/^Hosur$/),
  krishnagiri: timeOf(/^Krishnagiri town$/),
  shoolagiri: timeOf(/^Shoolagiri town$/) || timeOf(/Shoolagiri$/), // the town (or its hospital)
  chinnar: timeOf(/Chinnar/),
  hospital: timeOf(/^Nearest hospital/),
  school: timeOf(/^Nearest school/),
}

/* ───────────────────────── the Bangalore areas (Area Profiles) ───────────────────────── */
const AREA_IDS = [
  { re: /^Whitefield/i, id: 'whitefield', name: 'Whitefield', short: 'Whitefield', keys: ['whitefield'] },
  { re: /^Electronic City/i, id: 'electronic-city', name: 'Electronic City', short: 'Electronic City', keys: ['electronic city', 'e-city'] },
  { re: /^Attibele/i, id: 'attibele', name: 'Attibele', short: 'Attibele', keys: ['attibele'] },
  { re: /^Hebbal/i, id: 'hebbal', name: 'Hebbal and Manyata', short: 'Hebbal', keys: ['hebbal', 'north bangalore'] },
]

/** "1 h 40 m - 2 h today; ~1 h 20 - 1 h 30 via STRR once open" → [{ min: '100-120' }, { min: '80-90', via: 'STRR', later: true }] */
function parseDrive(s) {
  return String(s)
    .split(';')
    .map((part) => {
      const p = part.trim().replace(/^~\s*/, '')
      const re = /(\d+)\s*h(?:\s*(\d+)\s*m?\b)?|(\d+)/g
      const v = []
      let m
      while ((m = re.exec(p)) && v.length < 2) v.push(m[3] != null ? +m[3] : +m[1] * 60 + (+m[2] || 0))
      if (v.length === 2 && v[0] < 10 && v[1] >= 60) v[0] *= 60 // "2 - 2 h 30" = 2 h to 2 h 30
      const via = p.match(/via (.+?)(?:\s+once open)?$/)?.[1]
      return {
        min: v.length === 2 && v[0] !== v[1] ? `${v[0]}-${v[1]}` : `${v[0]}`,
        via: via && via.replace(/\bNH44\b/g, 'NH-44').replace(/\s*\+\s*/g, ' and '),
        later: /once open/.test(p),
      }
    })
    .filter((d) => d.min !== 'undefined')
}
const publishable = (s) => s && !/not found|no clean source|vary/i.test(s)

const areas = research.area_profiles.by_area.map((row) => {
  const known = AREA_IDS.find((a) => a.re.test(row.area))
  const name = known?.name || clean(row.area.replace(/\(.*?\)/g, ''))
  const drive = parseDrive(row.est_drive_time_sat_morning)
  return {
    id: known?.id || slugify(name),
    name,
    short: known?.short || name,
    keys: known?.keys || [name.toLowerCase()],
    row,
    fit: parseInt(row.fit_for_mq_1_5, 10) || 0,
    today: drive.find((d) => !d.later) || drive[0],
    later: drive.find((d) => d.later),
    pins: clean(row.main_pin_codes),
    // "Apartments ₹10,000-12,500/sq ft (one source also says …); plots …" → just the flat price
    flatPrice: clean(row.flat_price_level_2026)
      .replace(/\s*\([^)]*source[^)]*\)/gi, '')
      .replace(/;\s*plots.*$/i, '')
      .replace(/^Apartments\s+/i, '')
      .replace(new RegExp(`^${escapeRe(known?.short || name)}\\s+`), ''), // "Hebbal about ₹10,257…" in the Hebbal row
    plotPrice: publishable(row.plot_price_level) ? clean(row.plot_price_level).replace(/^Plots\s+/i, '') : null,
    growth: clean(row.price_growth_signal),
    yield: clean(row.rental_yield),
    metro: clean(row.metro),
  }
})
const areaById = Object.fromEntries(areas.map((a) => [a.id, a]))
const attibele = areaById.attibele

// plot prices around Bangalore (the areas that have them): "₹4,000-7,500"
const plotNums = areas.flatMap((a) => (a.plotPrice ? nums(a.plotPrice).filter((n) => n >= 1000) : []))
const PLOT_RANGE = plotNums.length ? `₹${fmt(Math.min(...plotNums))}-${fmt(Math.max(...plotNums))}` : null

const VARS = {
  rate: `₹${RATE}`,
  min: fmt(MIN),
  max: fmt(MAX),
  from: lakh(MIN * RATE),
  upto: lakh(MAX * RATE),
  total: TOTAL,
  acres: ACRES,
  under50: UNDER50.length,
  advance: ADVANCE,
  hosur: T.hosur,
  krishnagiri: T.krishnagiri,
  shoolagiri: T.shoolagiri,
  plotRange: PLOT_RANGE,
}
const fill = (s, extra = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => String(extra[k] ?? VARS[k] ?? m))
const fillStart = (s, extra) => ucFirst(fill(s, extra))

/* ───────────────────────── places ───────────────────────── */
const places = new Map() // slug → place
function place(slug, init) {
  if (!places.has(slug))
    places.set(slug, { slug, landmarks: [], companies: [], sectors: [], notes: [], items: new Map(), keys: [], sources: [], ...init })
  return places.get(slug)
}
const nameOf = (raw) => {
  const base = raw.replace(/\s*\((core|tn|tamil nadu)\)/gi, '').trim()
  const parts = base.split(/\s*\/\s*/)
  // "Haralur / Harlur Road", "Iblur / Ibbaluru": spellings of one place → the first
  if (parts.length === 2 && parts[0].slice(0, 2).toLowerCase() === parts[1].slice(0, 2).toLowerCase()) return parts[0]
  return parts.join(' and ')
}
const keysOf = (raw) =>
  raw
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .split(/\s*\/\s*/)
    .map((k) => k.trim())
    .filter(Boolean)
const addKeys = (p, keys) => keys.forEach((k) => !p.keys.includes(k) && p.keys.push(k))
const notePublic = (n) => n && typeof n === 'string' && !/catchment|outside core|income|centre point|distances/i.test(n)

// the areas and the Sarjapur Road hub
for (const a of areas) addKeys(place(a.id, { kind: 'area', name: a.name, area: a.id }), a.keys)
addKeys(place('sarjapur-road', { kind: 'corridor', name: 'Sarjapur Road', area: 'sarjapur-road' }), ['sarjapur'])

// sub-localities (Area research) - each belongs to one of the areas
const SUBLOCALITY = {
  'whitefield (core)': { merge: 'whitefield' },
  attibele: { merge: 'attibele' },
  hebbal: { merge: 'hebbal' },
  'hoodi / itpl': { slug: 'itpl-hoodi', name: 'ITPL and Hoodi', area: 'whitefield', keys: ['itpl', 'itpb', 'hoodi'] },
  'nagavara / manyata': { slug: 'manyata-tech-park', name: 'Manyata Tech Park and Nagavara', area: 'hebbal', keys: ['manyata', 'nagavara'] },
  kadugodi: { area: 'whitefield' },
  varthur: { area: 'whitefield' },
  'marathahalli / brookefield': { area: 'whitefield' },
  'mahadevapura / kr puram': { area: 'whitefield' },
  hoskote: { area: 'whitefield' },
  'electronic city phase 1': { area: 'electronic-city' },
  'electronic city phase 2': { area: 'electronic-city', keys: ['electronic city phase 2', 'e-city phase 2', 'huskur road'] },
  'hosa road / bommanahalli': { area: 'electronic-city' },
  'hebbagodi / bommasandra': { area: 'electronic-city' },
  chandapura: { area: 'electronic-city' },
  'begur / hulimavu': { area: 'electronic-city' },
  'sarjapur-attibele road': { area: 'attibele' },
  anekal: { area: 'attibele' },
  'hosur (tn)': { area: 'attibele', drive: 'hosur' }, // past Attibele: the site's own Hosur time, not Attibele's
  thanisandra: { area: 'hebbal' },
  hennur: { area: 'hebbal' },
  'yelahanka / jakkur': { area: 'hebbal' },
}
for (const row of research.sub_localities_and_pins.rows) {
  const raw = row.sub_locality
  const cfg = SUBLOCALITY[raw.toLowerCase()] || {}
  const name = cfg.name || nameOf(raw)
  const slug = cfg.merge || cfg.slug || slugify(name)
  const p = place(slug, { kind: 'locality', name, area: cfg.area || null })
  addKeys(p, cfg.keys || keysOf(raw))
  p.sources.push(`Sub-localities: ${raw}`)
  if (cfg.drive) p.drive = cfg.drive
  for (const l of String(row.key_landmarks_anchors || '').split(/\s*[,;]\s*/))
    if (l && !/^same /i.test(l) && !p.landmarks.includes(l)) p.landmarks.push(ucFirst(l))
}

// employers and tech parks (Area research) - clusters; some are the same place as a sub-locality
const CLUSTER = [
  ['itpb / itpl', { merge: 'itpl-hoodi' }],
  ['large campuses', { merge: 'whitefield' }],
  ['e-city phase 2', { merge: 'electronic-city-phase-2' }],
  ['manyata embassy business park', { merge: 'manyata-tech-park' }],
  ['epip zone', { slug: 'epip-zone', name: 'EPIP Zone', area: 'whitefield', keys: ['epip'] }],
  ['brigade tech park', { slug: 'brigade-tech-park', name: 'Brigade Tech Park and Prestige Shantiniketan', area: 'whitefield', keys: ['brigade tech park', 'shantiniketan'] }],
  ['rmz ecoworld', { slug: 'outer-ring-road-tech-parks', name: 'the Outer Ring Road tech parks', area: 'sarjapur-road', keys: ['orr', 'outer ring road'] }],
  ['infosys phase 1', { slug: 'infosys-electronic-city', name: 'Infosys Electronic City', area: 'electronic-city', keys: ['infosys'] }],
  ['velankani', { slug: 'velankani-tech-park', name: 'Velankani Tech Park', area: 'electronic-city', keys: ['velankani'] }],
  ['biocon', { slug: 'biocon-park', name: 'Biocon Park', area: 'electronic-city', keys: ['biocon', 'syngene'] }],
  ['attibele / bommasandra / jigani', { slug: 'jigani-and-attibele-industrial-areas', name: 'the Jigani, Attibele and Bommasandra industrial areas', titleName: 'Jigani & Attibele Industrial Areas', area: 'attibele', keys: ['jigani', 'industrial area'] }],
  ['hosur sipcot', { slug: 'hosur-sipcot', name: 'Hosur SIPCOT', area: 'attibele', keys: ['sipcot'], drive: 'hosur' }],
  ['kirloskar', { slug: 'kirloskar-business-park', name: 'Kirloskar Business Park and Karle Town Centre', area: 'hebbal', keys: ['kirloskar', 'karle', 'ramaiah'] }],
]
for (const row of research.employers_and_tech_parks.rows) {
  const raw = row.tech_park_employer_cluster
  const cfg = CLUSTER.find(([k]) => raw.toLowerCase().startsWith(k))?.[1] || {}
  const name = cfg.name || nameOf(raw.replace(/\s*\(.*?\)/g, ''))
  const slug = cfg.merge || cfg.slug || slugify(name)
  const p = place(slug, { kind: 'workplace', name, area: cfg.area || null, ...(cfg.titleName && { titleName: cfg.titleName }) })
  addKeys(p, cfg.keys || keysOf(raw))
  p.sources.push(`Employers: ${raw}`)
  const companies = String(row.companies_examples || '')
  // "Mixed IT / ITeS", "Manufacturing, auto components", "Global firms" describe the place, they aren't companies
  if (/mixed|manufactur|global firms|multi-company/i.test(companies)) p.sectors.push(clean(companies))
  else
    for (const c of companies.split(/\s*,\s*/)) {
      const name = clean(c).replace(/\s*per source/i, '').replace(/(\d) ac\)/, '$1 acres)')
      if (name && !p.companies.includes(name)) p.companies.push(name)
    }
  if (cfg.drive) p.drive = cfg.drive
}

// localities (Sarjapur area map) - the corridor's own places; the same place as a page above merges in
const SARJAPUR_MERGE = { 'sarjapur town': 'sarjapur-road', bommasandra: 'hebbagodi-and-bommasandra', hebbagodi: 'hebbagodi-and-bommasandra', marathahalli: 'marathahalli-and-brookefield' }
const localityNames = new Set(sarjapur.localities.rows.map((r) => r.name.toLowerCase()))
for (const row of sarjapur.localities.rows) {
  const raw = row.name
  const name = nameOf(raw)
  const slug = SARJAPUR_MERGE[raw.toLowerCase()] || slugify(name)
  const p = place(slug, { kind: 'locality', name, area: 'sarjapur-road' })
  addKeys(p, keysOf(raw))
  p.sources.push(`Sarjapur localities: ${raw}`)
  if (notePublic(row.sub_area_note) && !p.notes.includes(row.sub_area_note)) p.notes.push(row.sub_area_note)
}
// the zones of the Sarjapur map, as a phrase: "Mid-Corridor: Doddakannelli, Carmelaram & Hadosiddapura" →
// "the mid-corridor of Sarjapur Road (Doddakannelli, Carmelaram and Hadosiddapura)";
// "Dommasandra, Kodathi & Off-Sarjapur Belt" → "the Dommasandra, Kodathi and Off-Sarjapur belt of Sarjapur Road"
const zonePhrase = (zone) => {
  const z = clean(zone).replace(/\s*\([^)]*\)/g, '').replace(/\s*&\s*/g, ' and ')
  const [head, tail] = z.split(/\s*:\s*/)
  if (tail) return `the ${head.toLowerCase()} of Sarjapur Road (${tail})`
  return `the ${z.replace(/\s+belt$/i, '')} belt of Sarjapur Road`
}
for (const z of sarjapur.apartments.zones)
  for (const a of z.areas_included) {
    const p = places.get(slugify(nameOf(a)))
    if (p && !p.zone) Object.assign(p, { zone: zonePhrase(z.zone_name), zoneNo: z.zone_number })
  }

/* ── researched localities (research.json → "localities"), for the four areas the site focuses on: landmarks
   each checked against a public source (the sources stay in the research file). A locality we already had gets
   the landmarks it lacked (enough of them and its page goes live); a new one gets a page of its own. ── */
const RESEARCH_CAT = {
  school: 'schools',
  hospital: 'hospitals',
  'tech park': 'work',
  lake: 'spots',
  temple: 'places',
  mall: 'spots',
  market: 'spots',
  'railway station': 'places',
  'metro station': 'places',
  road: 'places',
  landmark: 'places',
}
const FOCUS_AREAS = new Set(['sarjapur-road', 'whitefield', 'electronic-city', 'attibele'])
// the towns and villages around the estate itself - Hosur, Krishnagiri and Kuppam sides, and Kolar district (Malur,
// Masti): their drive is the estate's own ("near Veppanapalli"), and their search titles read "Farm land for sale near X"
const LOCAL_AREAS = new Set(['hosur', 'krishnagiri', 'kuppam', 'kolar'])
const ROAD_SHY = new Set(['hosur']) // keys that don't match "<key> Road" (Bangalore's Hosur Road isn't Hosur)
// already a page of its own (the search page /farmland/farm-plots-for-sale-shoolagiri) - not a second one
const SKIP_RESEARCH = new Set(['shoolagiri'])
for (const r of verified.localities || []) {
  if (!(FOCUS_AREAS.has(r.area) || LOCAL_AREAS.has(r.area)) || !r.landmarks?.length) continue
  const name = nameOf(r.name)
  const slug = slugify(name)
  if (SKIP_RESEARCH.has(slug)) continue
  const p = places.get(slug) || place(slug, { kind: 'locality', name, area: r.area })
  if (LOCAL_AREAS.has(r.area)) {
    p.drive ||= 'local'
    p.town = true
    // "Thally Road, Hosur" is a Hosur address, not Thally town (keyRe below)
    if (r.kind === 'town' || r.kind === 'village') keysOf(r.name).forEach((k) => ROAD_SHY.add(k))
  }
  if (r.kind && !p.placeKind) p.placeKind = r.kind
  if (r.road && !p.road) p.road = clean(r.road)
  addKeys(p, keysOf(r.name))
  p.sources.push(`Research: ${r.name}`)
  if (r.pin && !p.pin) p.pin = String(r.pin).match(/\d{6}/)?.[0]
  if (r.where && !p.where) p.where = ucFirst(clean(r.where).replace(/\.$/, '')) // → the section's line, not the opening
  // the same place under two spellings ("Whitefield (Kadugodi) metro terminal" / "… metro station") is listed once
  const known = () => [...p.landmarks, ...p.items.keys()].map((n) => n.toLowerCase().slice(0, 24))
  for (const l of r.landmarks) {
    const n = l.name && clean(l.name)
    if (n && !known().includes(n.toLowerCase().slice(0, 24))) p.items.set(n, RESEARCH_CAT[l.category] || 'places')
  }
}

if (places.has('hosur')) places.get('hosur').town = true

// Budigere Cross, on Old Madras Road east of Whitefield: a cluster of large gated apartment communities (the homes
// research, Dec 2026) - its own page, so those homes aren't filed under Sarjapur Road. Battarahalli is KR Puram's side.
addKeys(place('budigere-cross', { kind: 'locality', name: 'Budigere Cross', area: 'whitefield' }), ['budigere', 'old madras road'])
addKeys(places.get('mahadevapura-and-kr-puram'), ['battarahalli'])
// Hosur's road pages also answer to the short names addresses use ("Rayakottai Road, Hosur")
for (const [slug, keys] of [['hosur-rayakottai-road', ['rayakottai road']], ['hosur-denkanikottai-road', ['denkanikottai road']]])
  if (places.has(slug)) addKeys(places.get(slug), keys)

/* ── things around each place: tech parks, schools, hospitals, spots, homes - attached by name ── */
const DEVELOPERS = /prestige|sobha|mana |assetz|brigade|nambiar|purva|shriram|ozone|adarsh|mantri|sjr |sumadhura|godrej|lodha|birla|confident|vaswani/i
const items = []
const seen = new Set()
const addItem = (name, note, cat) => {
  const key = name.toLowerCase()
  if (seen.has(key)) return
  seen.add(key)
  items.push({ name: clean(name), text: `${name} | ${note || ''}`.toLowerCase(), cat })
}
for (const r of sarjapur.tech_parks_industry.rows)
  if (!/outside the catchment/i.test(String(r.sub_area_note))) addItem(r.name, typeof r.sub_area_note === 'string' ? r.sub_area_note : '', 'work')
for (const r of sarjapur.schools_hospitals.rows) addItem(r.name, r.sub_area_note, r.category === 'Hospital' ? 'hospitals' : 'schools')
for (const r of sarjapur.spots_retail.rows) addItem(r.name, r.sub_area_note, 'spots')
for (const z of sarjapur.apartments.zones)
  for (const kind of ['apartments', 'villas', 'forked']) for (const pr of z[kind] || []) addItem(pr.project_name, pr.location, 'homes')
for (const r of sarjapur.all_locations.rows)
  if (!localityNames.has(r.name.toLowerCase())) addItem(r.name, r.sub_area_note, DEVELOPERS.test(r.name) ? 'homes' : 'places')

const keyRe = (k) => new RegExp(`\\b${escapeRe(k)}\\b${ROAD_SHY.has(k) ? '(?!\\s+road|-[a-z]+\\s+road)' : ''}`) // "Bagalur-Sarjapur Road" is a road, not Bagalur
const allPlaces = [...places.values()]
for (const it of items) {
  for (const p of allPlaces) {
    if (p.keys.some((k) => keyRe(k).test(it.text)) && !p.keys.includes(it.name.toLowerCase())) p.items.set(it.name, it.cat)
  }
}

/* ── the homes (research.json): each one placed in the locality its verified address names ── */
const TYPE_LABEL = { apartments: 'Apartments', villas: 'Villas', 'row houses': 'Row houses', 'villas and apartments': 'Villas and apartments' }
const typeLabel = (t) => TYPE_LABEL[t] || (t ? ucFirst(t.replace(/\s*\(.*?\)/g, '')) : 'Homes')
const typePhrase = (t) =>
  ({ apartments: 'an apartment community', villas: 'a villa community', 'row houses': 'a row-house community', 'villas and apartments': 'a community of villas and apartments' })[t] ||
  (/township/i.test(t || '') ? 'a township' : 'a residential community')
/** "Prestige Group (Prestige Estates Projects)" → "Prestige"; "Sobha Limited" → "Sobha". */
const devShort = (d) =>
  d
    ? d
        .replace(/\s*\(.*?\)/g, '')
        .replace(/\b(Pvt\.?|Private|Limited|Ltd\.?|Developers?|Builders?|Projects|Infrastructure|Estates?|Properties|Property|Corporation|Enterprises|Group|Homes|Constructions?)\b\.?/gi, '')
        .replace(/\s+(and|&)\s*$/i, '')
        .replace(/\s+/g, ' ')
        .trim()
        // "42 Estates" → "42" says nothing: keep the full name when the short one is a number or a couple of letters
        .replace(/^(\d+|\w{1,2}|[A-Z]{3})$/, () =>
          d
            .replace(/\s*\(.*?\)/g, '')
            .replace(/\s+(Pvt\.?|Private)?\s*(Ltd\.?|Limited)\.?$/i, '') // "DSR Infrastructure Pvt Ltd" → "DSR Infrastructure"
            .trim()
        ) || null
    : null
/** Research wording that stays in the research file: "(per portals, unverified)", "per one portal". */
const unnote = (s) =>
  clean(
    String(s || '')
      .replace(/\s*\((?:[^)]*(?:per |portal|source|unverified|unconfirmed|listed|according))[^)]*\)/gi, '')
      .replace(/\s*(?:,\s*)?(?:per|according to|as per)\s+(?:one|two|some|the|several)?\s*(?:portals?|sources?|listings?|sites?)\b/gi, '')
      .replace(/\s*(?:named in|per|according to)\s+(?:the\s+)?sources?\b/gi, '')
      .replace(/\s+(?:per|according to|as per)\s+[A-Z][\w.]*(?:\s+[A-Z][\w.]*)?\s*$/, '') // "… per Housing.com"
  )
const knownDeveloper = (d) => (d && !/^(tbc|tba)\b|^(unknown|n\/?a|not known|unclear)$/i.test(d.trim()) ? d : null)
/** Research addresses carry notes ("(some portals say HSR Layout …)") - keep only the address. */
const cleanLoc = (s) => {
  let t = String(s || '')
    .replace(/,?\s*(?:about\s*)?[\d.]+\s*km\b[^,;()]*/gi, '') // "about 1.2 km off Sarjapur Road" - minutes only on this site
    .replace(/\s*\([^)]*(?:portal|per |some |say|source|tag|listed|survey|unconfirmed)[^)]*\)/gi, '')
    .replace(/\s*\((?:near [^)]*)\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
  // a bracket left open or closed by the trims above
  while ((t.match(/\(/g) || []).length > (t.match(/\)/g) || []).length) t = t.replace(/\s*\([^()]*$/, '')
  while ((t.match(/\)/g) || []).length > (t.match(/\(/g) || []).length) t = t.replace(/\)(?=[^)]*$)/, '')
  return t.replace(/[\s,;/-]+$/, '')
}
const LOC_RANK = { locality: 0, area: 1, corridor: 2 }
const homePlaces = allPlaces.filter((p) => p.kind in LOC_RANK)
/** The most specific place the address names (a locality before an area before Sarjapur Road), then the earliest. */
function placeOfText(text) {
  const t = String(text || '').toLowerCase()
  const better = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] // rank, then position, then longer key
  let best = null
  for (const p of homePlaces)
    for (const k of p.keys) {
      const m = keyRe(k).exec(t)
      if (!m) continue
      const score = [LOC_RANK[p.kind], m.index, -k.length]
      if (!best || better(score, best.score) < 0) best = { p, score }
    }
  return best?.p || places.get('sarjapur-road')
}
const homes = verified.projects.map((r) => {
  // the address first; the town ("Hosur") only when the address names no place we know
  const at = placeOfText([r.locality, r.city].filter(Boolean).join(", "))
  const base = slugify(r.name)
  // figures (acres, homes, sizes, status) only where the developer / RERA or two listings agree
  return {
    ...r,
    slug: places.has(base) ? `${base}-homes` : base,
    at,
    show: r.confidence !== 'low',
    location: clean(cleanLoc(r.locality)).replace(/,\s*,/g, ',').replace(/,\s*$/, ''),
    developer: knownDeveloper(r.developer),
    configurations: r.configurations ? unnote(r.configurations) : null,
    // "19 towers (per NoBroker)" → "19 towers" - who said it stays in the research file
    highlights: (r.highlights || []).map((x) => unnote(x.replace(/\s*\((?:per|as per)\s[^)]*\)/gi, ''))).filter(Boolean),
  }
})
for (const h of homes) (h.at.homes ||= []).push(h)

/** How many facts a place has of its own (not shared with its area or the estate). */
const factsOf = (p) =>
  p.landmarks.length + p.companies.length + p.sectors.length + [...p.items.values()].filter((c) => c !== 'homes').length + (p.homes?.length || 0) + (p.notes.length ? 1 : 0)

/* ───────────────────────── page parts ───────────────────────── */
/** The drive, from a place's side of Bangalore. */
function driveFor(areaId, place) {
  if (areaId === 'local') {
    const own = place && TOWN_DRIVE[place.slug]
    const known = [
      { label: 'Krishnagiri town to the estate', value: T.krishnagiri },
      { label: 'Shoolagiri to the estate', value: `About ${T.shoolagiri}` },
      { label: 'Hosur to the estate', value: T.hosur, hint: 'Via Bagalur and Berigai' },
    ]
    if (own)
      return {
        own: true,
        lead: `about ${own} from ${place.name}, near Veppanapalli`,
        short: `${own} from ${place.name}`,
        phone: `${own} from ${place.name}`,
        meta: `${own} from ${place.name}, near Veppanapalli`,
        rows: [{ label: `${ucFirst(place.name)} to the estate`, value: own }, ...known.filter((r) => !r.label.toLowerCase().startsWith(place.name.toLowerCase()))],
      }
    return {
      local: true,
      lead: `near Veppanapalli - ${T.krishnagiri} from Krishnagiri town, about ${T.shoolagiri} from Shoolagiri and ${T.hosur} from Hosur`,
      short: `${T.krishnagiri} from Krishnagiri`,
      phone: `${T.krishnagiri} from Krishnagiri`,
      meta: `near Veppanapalli, ${T.krishnagiri} from Krishnagiri`,
      rows: known,
    }
  }
  if (areaId === 'hosur' && T.hosur) {
    return {
      lead: `${T.hosur} via Bagalur and Berigai`,
      short: `${T.hosur} from Hosur`,
      phone: `${T.hosur} from Hosur`,
      meta: `${T.hosur} from Hosur, via Bagalur and Berigai`,
      rows: [
        { label: 'Hosur to the estate', value: T.hosur, hint: 'Via Bagalur and Berigai' },
        { label: 'Krishnagiri town to the estate', value: T.krishnagiri },
      ],
    }
  }
  if (areaId === 'sarjapur-road') {
    return {
      lead: `through Attibele and NH-44 - ${attibele.today.min} min from Attibele to Shoolagiri on a Saturday morning, then about ${T.shoolagiri} on`,
      leadIs: `a drive through Attibele and NH-44 - ${attibele.today.min} min from Attibele to Shoolagiri on a Saturday morning, then about ${T.shoolagiri} on`,
      short: `via Attibele and NH-44`,
      phone: `a drive via Attibele and NH-44`,
      meta: `a drive via Attibele and NH-44`,
      rows: [
        { label: 'Sarjapur Road to NH-44', value: 'At Attibele', hint: 'By the Sarjapur-Attibele road' },
        { label: 'Attibele to Shoolagiri', value: `${attibele.today.min} min`, hint: `Saturday morning${attibele.today.via ? `, via ${attibele.today.via}` : ''}` },
        { label: 'Shoolagiri to the estate', value: `About ${T.shoolagiri}` },
      ],
    }
  }
  const a = areaById[areaId]
  if (!a) {
    return {
      lead: `near Veppanapalli, ${T.krishnagiri} from Krishnagiri town`,
      short: `${T.krishnagiri} from Krishnagiri`,
      phone: `${T.krishnagiri} from Krishnagiri`,
      meta: `near Veppanapalli, ${T.krishnagiri} from Krishnagiri`,
      rows: estateDriveRows(),
    }
  }
  const whole = plusMin(a.today.min, T.shoolagiri)
  return {
    lead: `${a.today.min} min to Shoolagiri on a Saturday morning${a.today.via ? ` via ${a.today.via}` : ''}, then about ${T.shoolagiri} to the estate`,
    short: `about ${whole} min away`,
    phone: `about ${whole} min from ${a.short}`,
    meta: `about ${whole} min from the ${a.short} side`,
    rows: [
      { label: `${a.short} side to Shoolagiri`, value: `${a.today.min} min`, hint: `Saturday morning${a.today.via ? `, via ${a.today.via}` : ''}` },
      ...(a.later ? [{ label: 'Once the STRR opens', value: `About ${a.later.min} min`, hint: a.later.via ? `Via ${a.later.via}` : undefined }] : []),
      { label: 'Shoolagiri to the estate', value: `About ${T.shoolagiri}` },
    ],
  }
}
/** "Malur is on SH95 Hoskote-Malur Road. " - not for a road's own page ("Hosur-Bagalur Road is on Hosur-Bagalur Road") */
const roadLine = (p) => {
  if (!p.road) return ''
  const road = p.road.split(/s*;s*/)[0] // "SH17 …; start of SH17C …" → the first road
  const [n, r] = [p.name.toLowerCase(), road.toLowerCase()]
  if (n === r || (/ road$/.test(n) && (r.includes(n) || n.includes(r)))) return ''
  // "Near SH226 …", "Junction of SH17C …", "Off Sarjapur Road": the line reads as written
  if (/^junction of /i.test(road)) return `${ucFirst(p.name)} is at the ${lcFirst(road)}. `
  if (/^(near|off|by|at|beside) /i.test(road)) return `${ucFirst(p.name)} is ${lcFirst(road)}. `
  return `${ucFirst(p.name)} is on ${road}. `
}
/** "50-70" + "30 min" → "80-100" (a range or one number, in minutes) */
const plusMin = (range, add) => {
  const n = parseInt(add, 10) || 0
  return String(range)
    .split('-')
    .map((x) => parseInt(x, 10) + n)
    .join('-')
}
const estateDriveRows = () =>
  group('travel')
    .filter(isTimed)
    .map((i) => ({ label: shortName(i.name), value: i.time }))

// (homes are their own section now - verified pages, not the sheet's raw names)
const CAT_TITLES = { work: 'Workplaces', schools: 'Schools', hospitals: 'Hospitals', spots: 'Spots and shopping', places: 'Landmarks' }
/** The homes in a place, as links to their pages: "Apartments by Sobha". */
const homeLinks = (list) =>
  list.map((h) => ({ href: placePath(h.slug), label: h.name, hint: `${typeLabel(h.type)}${devShort(h.developer) ? ` by ${devShort(h.developer)}` : ''}` }))
function aroundSection(p, title) {
  const groups = []
  if (p.landmarks.length) groups.push({ title: 'Landmarks', items: p.landmarks })
  if (p.companies.length) groups.push({ title: 'Companies here', items: p.companies })
  if (p.sectors.length) groups.push({ title: 'What’s here', items: p.sectors })
  for (const cat of Object.keys(CAT_TITLES)) {
    const its = [...p.items].filter(([, c]) => c === cat).map(([n]) => n)
    if (its.length) {
      const existing = groups.find((g) => g.title === CAT_TITLES[cat])
      if (existing) existing.items.push(...its.filter((n) => !existing.items.includes(n)))
      else groups.push({ title: CAT_TITLES[cat], items: its })
    }
  }
  return groups.length ? { type: 'list', title, groups } : null
}

/* ── `near` - a place page's own facts: where it is, the drive, a few facts (a home's details, an area's pin
   codes) and what's around it. It's what makes each place page its own, not a copy of the next; it's shown as
   questions in the page's FAQ (see "each place page's own facts, as questions" below). `near.around` items are
   names; the ones with a page of their own (a landmark, a home) get their link once every page is built. ── */
const AROUND_MAX = 6
function aroundGroups(p, skip = new Set()) {
  const by = new Map()
  // a landmark isn't listed around itself - also not under a longer spelling ("… metro station (Purple Line terminus)")
  const skipped = (n) => [...skip].some((s) => n.toLowerCase().startsWith(s))
  const put = (title, names) => {
    for (const n of names) {
      if (!n || skipped(n)) continue
      const list = by.get(title) || by.set(title, []).get(title)
      if (!list.includes(n)) list.push(n)
    }
  }
  put('Landmarks', p.landmarks)
  put('Companies here', p.companies)
  put('What’s here', p.sectors)
  for (const cat of Object.keys(CAT_TITLES)) put(CAT_TITLES[cat], [...p.items].filter(([, c]) => c === cat).map(([n]) => n))
  const groups = [...by].map(([title, names]) => ({ title, items: names.slice(0, AROUND_MAX).map((label) => ({ label })) }))
  const homesHere = (p.homes || []).filter((h) => h.show)
  if (homesHere.length) groups.push({ title: 'Homes', items: homesHere.slice(0, AROUND_MAX).map((h) => ({ label: h.name, href: placePath(h.slug) })) })
  return groups.slice(0, 4)
}
const aroundCount = (groups) => groups.reduce((n, g) => n + g.items.length, 0)

function compareSection(a, title) {
  const rows = []
  if (a.flatPrice) rows.push({ label: `Flats in ${a.short}`, value: a.flatPrice })
  if (a.plotPrice) rows.push({ label: `Plots around ${a.short}`, value: a.plotPrice })
  if (!rows.length) return null
  rows.push({ label: 'Mount Quintaa', value: `₹${RATE} per sq ft`, main: true })
  return { type: 'compare', title, rows, note: 'Area prices are market estimates for 2026.' }
}

/** A plot of 10,000 sq ft costs what N sq ft of a flat costs, at the area's average flat price. */
function flatEquivalent(a) {
  const perSqft = nums(a.flatPrice).find((n) => n >= 1000)
  return perSqft ? Math.round((10000 * RATE) / perSqft / 10) * 10 : null
}

/* ── FAQs: every answer is the site's own wording or built from its facts ── */
const FAQ = {
  price: () => ({
    q: 'What does a plot cost?',
    a: `₹${RATE} per sq ft at the pre-launch rate - about ${lakh(MIN * RATE)} for the smallest plot (${fmt(MIN)} sq ft) up to about ${lakh(MAX * RATE)} for the largest (${fmt(MAX)} sq ft). Stamp duty and registration follow Tamil Nadu rules.`,
  }),
  charges: () => ({ q: 'Are there other charges on top of the price?', a: faqA('What is the price') }),
  book: () => ({ q: 'How do I book a plot?', a: faqA('How do I book') }),
  legal: () => ({ q: 'Is the project approved and are the titles clear?', a: faqA('Is the project') }),
  titles: () => ({ q: 'How are the land titles checked?', a: faqA('Is the project') }),
  nri: () => ({ q: 'Can buyers from Karnataka or abroad buy land here?', a: faqA('Can Bangalore') }),
  rental: () => ({ q: 'How does the rental income work?', a: faqA('How does rental income') }),
  estate: () => ({ q: 'What is on the estate?', a: faqA('What is on the estate') }),
  drive: () => ({ q: 'How far is it from Bangalore and Hosur?', a: faqA('How long is the drive') }),
  flexible: () => ({ q: 'Can the payment dates be changed?', a: pricing.reservation.flexible.replace(/^[^?]*\?\s*/, '') }),
  corpus: () => ({ q: 'When is the corpus fund paid?', a: pricing.reservation.corpus }),
  under50: () => ({
    q: 'Which plots cost under ₹50 lakh?',
    a: `${UNDER50.length} of the ${TOTAL} plots - every plot up to ${fmt(UNDER50_MAX)} sq ft - come in under ₹50 lakh at ₹${RATE} per sq ft, before stamp duty and registration. The plot map shows each plot’s size.`,
  }),
  available: () => ({ q: 'How many plots are still available?', a: `${AVAIL} of the ${TOTAL} Phase 1 plots are available right now. The plot map shows which ones, with each plot’s size.` }),
  visit: () => ({ q: 'Can I see the land before I decide?', a: `Yes - site visits run daily, ${HOURS}, with free pickup on request. Book a visit and our team will call to fix a time.` }),
  managed: () => ({
    q: 'What does “managed” mean here?',
    a: 'The estate is looked after all year round - gated security, internal roads, water, power and upkeep - so it stays cared for between your visits. Our team can tell you what’s included for your own plot.',
  }),
  gated: () => ({ q: 'Is the estate gated?', a: 'Yes. There is a single gated entrance, and every plot is reached from it along the internal roads.' }),
  build: () => ({
    q: 'Can I build a house on my plot?',
    a: 'Yes - you can build your own weekend villa. Once it’s ready, MQ Hospitality can list and run it, sharing the rental income with you, and you block your own dates anytime.',
  }),
  premium: () => ({
    q: 'Which plots are premium or have a mountain view?',
    a: `${plotCategories.premium.plots.length} plots are premium and ${plotCategories.mountain.plots.length} look out to the hills. Plots face north, face east or sit in premium spots - the plot map shows each one.`,
  }),
  shoolagiri: () => ({
    q: 'Where exactly is the estate?',
    a: `Near Veppanapalli in Krishnagiri district, Tamil Nadu - about ${T.krishnagiri} from Krishnagiri town and ${T.shoolagiri} from Shoolagiri. ${site.contact.address.street}, ${site.contact.address.locality}.`,
  }),
  loan: () => ({ q: 'Can I get a loan for the plot?', a: `Our team can talk you through loans when they call. ${pricing.reservation.flexible}` }),
  builtSoFar: () => ({
    q: 'Is the project real - what’s built so far?',
    a: 'The internal roads are laid and the clubhouse foundation is in. Come and walk the land - site visits run daily, with free pickup on request.',
  }),
  farFromWhitefield: () => {
    const a = areaById.whitefield
    return {
      q: 'Isn’t it too far from Whitefield?',
      a: `On a Saturday morning it’s ${a.today.min} min from the Whitefield side to Shoolagiri today${a.later ? `, and about ${a.later.min} min once the STRR opens` : ''} - then about ${T.shoolagiri} to the estate. It’s a drive for the weekend, not a daily commute.`,
    }
  },
  whyTamilNadu: () => ({
    q: 'Why Tamil Nadu and not Karnataka?',
    a: `Price, mainly: ₹${RATE} per sq ft here, against ${attibele.plotPrice} for plots around Attibele. The estate sits in Tamil Nadu’s Hosur growth belt, and buyers from Karnataka can buy here.`,
  }),
  whySouth: () => ({
    q: 'Why go south when North Bangalore has farmland?',
    a: `For a calmer weekend than the Nandi Hills traffic - a gated, managed estate with a clubhouse, pool and pond, at ₹${RATE} per sq ft. The drive gets quicker once the STRR opens via Hoskote.`,
  }),
  // the questions people ask search engines and AI assistants about managed farmland (keyword research, Dec 2026) -
  // answered from the site's own facts; no return promises
  whatManaged: () => ({
    q: 'What is managed farmland?',
    a: 'Farmland you own outright, inside an estate a team looks after for you - gated security, internal roads, water, power and upkeep - so the land is cared for between your visits. At Mount Quintaa your plot of about 10,000 sq ft is yours; the estate team runs everything around it.',
  }),
  goodInvestment: () => ({
    q: 'Is managed farmland a good investment?',
    a: `It depends on what you want from it. Land is a long-term holding, not a quick return - buy it for weekends, a future home or rental income, and only after your lawyer has checked the documents. Mount Quintaa makes no return promises: after the ${ADVANCE} advance your lawyer gets the documents before any further payment, the pre-launch price is ₹${RATE} per sq ft, and rental income is an option once your villa is built.`,
  }),
  checkProject: () => ({
    q: 'How do I check a managed farmland project before buying?',
    a: `Ask for the title deed, patta, encumbrance certificate and layout approval, and have your own lawyer check them before you commit. Visit the land, see what is already built, and get what "managed" includes in writing. At Mount Quintaa the ${ADVANCE} advance blocks your plot, the documents go to your lawyer within 15 days, and nothing more is paid until your lawyer clears them.`,
  }),
  landDocs: () => ({
    q: 'Which land documents should I check in Tamil Nadu?',
    a: 'The patta and chitta (the revenue records of who owns the land and its type), the FMB sketch (the survey map), an encumbrance certificate showing the land is free of loans and disputes, and the earlier sale deeds. Patta, chitta and the encumbrance certificate can be checked online on Tamil Nadu government portals; your lawyer should verify all of them before you commit to the purchase.',
  }),
  placeDrive: (p, drive) =>
    drive.local
      ? {
          q: `How do I get to Mount Quintaa from ${p.name}?`,
          a: `${roadLine(p)}Mount Quintaa is ${drive.lead}. Our team can share the exact route when they call to fix your visit.`,
        }
      : drive.own
      ? { q: `How far is Mount Quintaa from ${p.name}?`, a: `${ucFirst(drive.lead)}, in Krishnagiri district. ${roadLine(p)}Our team can share the exact route when they call to fix your visit.` }
      : { q: `How far is Mount Quintaa from ${p.name}?`, a: `${ucFirst(drive.lead)}. The estate is near Veppanapalli, ${T.krishnagiri} from Krishnagiri town.` },
}
const faqList = (ids, ...args) => ids.map((id) => FAQ[id]?.(...args)).filter((f) => f?.a)

/* ── the sections an intent page can show (copy.js picks them) ── */
const SECTIONS = {
  priceCompare: () => ({
    type: 'compare',
    title: 'Land prices around Bangalore',
    rows: [
      ...areas.filter((a) => a.plotPrice).map((a) => ({ label: `Plots around ${a.short}`, value: a.plotPrice })),
      ...areas.filter((a) => !a.plotPrice && a.flatPrice).map((a) => ({ label: `Flats in ${a.short}`, value: a.flatPrice })),
      { label: 'Mount Quintaa', value: `₹${RATE} per sq ft`, main: true },
    ],
    note: 'Area prices are market estimates for 2026.',
  }),
  growth: () => ({
    type: 'rows',
    title: 'How prices around Bangalore have moved',
    rows: areas.map((a) => ({ label: a.short, value: a.growth })),
    note: 'Market estimates for homes and land in each area - not returns from Mount Quintaa.',
    long: true,
  }),
  schedule: () => ({
    type: 'steps',
    title: 'How payment works',
    sub: `${ADVANCE} blocks your plot; it’s registered in your name on day ${pricing.reservation.totalDays}.`,
    steps: pricing.reservation.steps.map((s) => ({ when: s.when, title: s.title, pay: s.pay, text: s.text })),
    note: pricing.reservation.flexible,
  }),
  under50: () => ({
    type: 'rows',
    title: 'What a plot costs',
    rows: [
      { label: 'Plots under ₹50 lakh', value: `${UNDER50.length} of ${TOTAL}` },
      { label: 'Still available under ₹50 lakh', value: `${UNDER50.filter((p) => p.status === 'available').length}` },
      { label: `Smallest plot (${fmt(MIN)} sq ft)`, value: `About ${lakh(MIN * RATE)}` },
      { label: `Largest plot (${fmt(MAX)} sq ft)`, value: `About ${lakh(MAX * RATE)}` },
      { label: 'To block a plot', value: ADVANCE },
    ],
    note: 'At the pre-launch rate, before stamp duty, registration and the corpus fund.',
  }),
  drive: () => ({ type: 'rows', title: 'How far it is', rows: [...estateDriveRows(), { label: 'Nearest hospital', value: T.hospital }] }),
  weekend: () => ({ type: 'rows', title: 'Weekend spots nearby', rows: group('weekend').filter(isTimed).map((i) => ({ label: i.name, value: i.time })) }),
  amenities: () => ({ type: 'list', title: 'On the estate', groups: [{ items: estateAmenities.map((a) => a.name) }] }),
  build: () => ({
    type: 'text',
    title: 'Build your own villa',
    paras: [FAQ.build().a, 'The clubhouse has rooms to stay over, so the weekends can start before your house is built.'],
  }),
  managed: () => ({ type: 'text', title: 'A managed, gated estate', paras: [FAQ.managed().a, FAQ.gated().a] }),
  rental: () => ({
    type: 'steps',
    title: 'Rental income, if you want it',
    steps: [
      { title: 'Build your villa', text: 'On your own plot of about 10,000 sq ft.' },
      { title: 'MQ Hospitality lists and runs it', text: 'When you’re not there.' },
      { title: 'The income is shared', text: 'Under a written agreement.' },
      { title: 'Your dates stay yours', text: 'Block your own dates anytime.' },
    ],
  }),
  offer: () => ({ type: 'list', title: 'Why buy at the pre-launch price', groups: [{ items: pricing.offer.why }] }),
  availability: () => ({
    type: 'rows',
    title: 'Phase 1 today',
    rows: [
      { label: 'Plots available', value: `${AVAIL} of ${TOTAL}` },
      { label: 'Premium plots', value: `${plotCategories.premium.plots.length}` },
      { label: 'Mountain-view plots', value: `${plotCategories.mountain.plots.length}` },
      { label: 'Plot sizes', value: `${fmt(MIN)}-${fmt(MAX)} sq ft` },
    ],
  }),
  plan: () => SECTIONS.availability(),
  legal: () => ({ type: 'text', title: 'Documents and who can buy', paras: [faqA('Is the project'), faqA('Can Bangalore')] }),
  employers: () => {
    const sipcot = places.get('hosur-sipcot')
    const hosur = places.get('hosur')
    const work = [...(sipcot?.companies || []), ...[...(sipcot?.items || []), ...(hosur?.items || [])].filter(([, c]) => c === 'work').map(([n]) => n)]
    return { type: 'list', title: 'Hosur’s industrial belt', groups: [{ items: [...new Set(work)] }] }
  },
  location: () => ({
    type: 'rows',
    title: 'Where the estate is',
    rows: [
      { label: 'Nearest hospital', value: T.hospital },
      { label: 'Nearest school', value: T.school },
      { label: 'Shoolagiri-Chinnar Reservoir', value: T.chinnar },
      { label: 'Krishnagiri town', value: T.krishnagiri },
      { label: 'Shoolagiri town', value: T.shoolagiri },
      { label: 'Hosur', value: T.hosur },
    ].filter((r) => r.value),
  }),
}

/* ───────────────────────── the pages ───────────────────────── */
const placePath = (slug) => `/farmland-near/${slug}`
const intentPath = (slug) => `${HUB}/${slug}`
const list_ = []
const byPath = new Map()
const add = (page) => {
  list_.push(page)
  byPath.set(page.path, page)
  return page
}

/* intents - one per meta title */
// the JSON's meta titles, then the searches added from the keyword research (copy.js)
const metaRows = [...S.meta_titles.sheets.meta_titles.rows, ...EXTRA_META_TITLES]
// a search folded into a stronger page (pseo/merged.js) is not built: its questions go to that page, and
// next.config.mjs sends its old address there
const foldedIntents = []
const intentPages = metaRows.map((row) => {
  const kw = row.target_keyword.trim()
  const key = kw.toLowerCase()
  const copy = INTENT_COPY[key] || {}
  const def = INTENT_DEFAULTS[row.intent] || INTENT_DEFAULTS['Property investment']
  const h1 = copy.h1 || ucFirst(kw)
  const path = intentPath(slugify(kw))
  if (MERGED[path]) {
    foldedIntents.push({ path, keyword: kw, faqIds: copy.faqs || def.faqs })
    return null
  }
  return add({
    kind: 'intent',
    intent: row.intent,
    keyword: kw,
    path,
    title: fill(TITLE_FIXES[key] || row.meta_title),
    h1,
    crumb: h1,
    description: fill(copy.description || `${ucFirst(kw)}: managed farm plots of about 10,000 sq ft at {rate}/sq ft near Veppanapalli, Krishnagiri district. Book a site visit.`),
    intro: fill(copy.intro || `Mount Quintaa has {total} managed farm plots of about 10,000 sq ft, at {rate} per sq ft, near Veppanapalli in Krishnagiri district.`),
    sectionIds: copy.sections || def.sections,
    faqIds: copy.faqs || def.faqs,
  })
}).filter(Boolean)
// the page that stays takes the folded pages' questions (dedupeFaqs drops repeats) and answers their searches too
for (const f of foldedIntents) {
  const to = intentPages.find((p) => p.path === MERGED[f.path])
  if (to) {
    to.faqIds = [...new Set([...to.faqIds, ...f.faqIds])]
    ;(to.alsoFor ||= []).push(f.keyword)
  }
}

/* the site-visit page (keyword list: "farmland site visit bangalore / free site visit farm plots") */
const visitPage = add({
  kind: 'visit',
  keyword: 'farmland site visit bangalore',
  path: intentPath('site-visit'),
  title: 'Farmland Site Visit From Bangalore | Free Pickup | Mount Quintaa',
  h1: 'Farmland site visit from Bangalore',
  crumb: 'Site visit',
  description: `Visit Mount Quintaa any day, ${HOURS}, with free pickup on request. Walk the plots, see the clubhouse foundation and meet the team.`,
  intro: `Site visits run daily, ${HOURS}. Walk the plots and the internal roads, see where the clubhouse is coming up and meet the team - with free pickup on request.`,
  sectionIds: ['drive', 'location'],
  faqIds: ['visit', 'book', 'price', 'drive'],
})

/* places */
const AREA_ORDER = [...areas].sort((a, b) => b.fit - a.fit).map((a) => a.id)
const placeList = [...places.values()]
for (const p of placeList) {
  const isArea = p.kind === 'area'
  const isCorridor = p.kind === 'corridor'
  const facts = factsOf(p)
  p.path = placePath(p.slug)
  p.noindex = !isArea && !isCorridor && facts < MIN_FACTS
  p.facts = facts
}

function placePage(p) {
  const drive = driveFor(p.drive || (isAreaId(p.area) || p.area === 'sarjapur-road' ? p.area : null), p)
  // the area's prices and objections - not for a place with its own drive (Hosur is past Attibele, in Tamil Nadu)
  const a = p.drive ? null : areaById[p.area]
  const name = p.name
  const sections = [{ type: 'rows', title: `The drive from ${name}`, rows: drive.rows }]
  const faqs = []
  let intro

  if (p.kind === 'area') {
    const copy = AREA_COPY[p.slug] || {}
    const extra = { flatArea: flatEquivalent(a) ?? '', areaPlot: a.plotPrice || '' }
    intro = copy.intro ? fill(copy.intro, extra) : `From ${name}, Mount Quintaa is ${drive.lead}.`
    if (copy.why) sections.push({ type: 'text', title: `Why ${a.short} buyers look at Mount Quintaa`, paras: [fill(copy.why, extra)] })
    const cmp = compareSection(a, `${a.short} prices and Mount Quintaa`)
    if (cmp) sections.push(cmp)
    sections.push({
      type: 'rows',
      title: `${a.short} at a glance`,
      rows: [
        { label: 'Pin codes', value: a.pins },
        { label: 'Metro', value: a.metro },
        { label: 'Price growth', value: a.growth },
        { label: 'Rental yield (flats)', value: a.yield },
      ].filter((r) => r.value),
      note: 'Market estimates for the area - not returns from Mount Quintaa.',
      long: true,
    })
    faqs.push(...faqList(copy.faqs || []))
  } else if (p.kind === 'corridor') {
    intro = `Sarjapur Road’s villas, gated towers and tech parks sit on the way to Mount Quintaa - out past Sarjapur town towards Bagalur, or by Attibele and NH-44. From Attibele it’s ${attibele.today.min} min to Shoolagiri on a Saturday morning, then about ${T.shoolagiri} on to the estate.`
    // the corridor today: metro, STRR, the ring road - each with its source and date (research.json)
    sections.push({
      type: 'rows',
      title: 'Sarjapur Road at a glance',
      rows: verified.sarjapur.facts.map((f) => ({ label: f.label, value: f.value, hint: f.source })),
      long: true,
    })
    sections.push({
      type: 'compare',
      title: 'Land prices on Sarjapur Road',
      rows: [...verified.sarjapur.prices.map((x) => ({ label: x.label, value: x.value, hint: x.source })), { label: 'Mount Quintaa', value: `₹${RATE} per sq ft`, main: true }],
      note: 'Asking prices on property portals - not sale prices.',
    })
    faqs.push(...SARJAPUR_FAQS())
  } else {
    const note = p.notes[0]
    const variants = [
      () => `From ${name}${note ? ` (${note})` : ''}, Mount Quintaa is ${drive.leadIs || drive.lead}. The estate has ${TOTAL} managed farm plots of about 10,000 sq ft beside a forest belt, at ₹${RATE} per sq ft.`,
      () => `Looking for farmland near ${name}? Mount Quintaa’s ${TOTAL} managed plots, about 10,000 sq ft each at ₹${RATE} per sq ft, are a weekend drive away: ${drive.lead}.`,
      () => `${ucFirst(name)}${note ? ` (${note})` : ''} to Mount Quintaa: ${drive.lead}. At the end of it, ${TOTAL} farm plots of about 10,000 sq ft at the pre-launch rate of ₹${RATE} per sq ft.`,
    ]
    // vary the opening between neighbours (a place with no side of Bangalore always gets the first)
    // the towns around the estate: where it is from them, not "a weekend drive away"
    const townVariants = [
      () => `Looking for farm land for sale near ${name}? Mount Quintaa’s ${TOTAL} managed plots, about 10,000 sq ft each at ₹${RATE} per sq ft, are ${drive.lead}.`,
      () => `For a farm plot near ${name}, Mount Quintaa is ${drive.lead}: ${TOTAL} managed plots of about 10,000 sq ft beside a forest belt, at ₹${RATE} per sq ft.`,
    ]
    const pick = a || p.drive || p.area === 'sarjapur-road' ? hash(p.slug) % variants.length : 0
    intro = p.drive === 'local' ? townVariants[hash(p.slug) % townVariants.length]() : variants[pick]()
    if (p.zone) sections.push({ type: 'text', title: `Where ${name} is`, paras: [`${ucFirst(name)} is in ${p.zone}.`] })
  }

  const around = aroundSection(p, `Around ${name}`)
  if (around) sections.push(around)
  // the homes here - each a link to its own page (on Sarjapur Road: every home on the map, by stretch of the road)
  if (p.kind === 'corridor') sections.push(homesByStretch())
  else if (p.homes?.length) sections.push({ type: 'links', title: `Homes around ${name}`, links: homeLinks(p.homes) })
  if (!isArea(p) && a) {
    const cmp = compareSection(a, `Prices on the ${a.short} side`)
    if (cmp) sections.push(cmp)
  }

  faqs.unshift(FAQ.placeDrive(p, drive))
  faqs.push(FAQ.price())
  if (!isArea(p) && a) faqs.push(...faqList((AREA_COPY[a.id]?.faqs || []).slice(0, 1)))
  if (p.kind === 'corridor') faqs.push(FAQ.nri())
  faqs.push(FAQ.visit())

  // the section of its own: where it is, the drive, an area's pin codes and metro, what's around it
  const near = {
    title: `From ${name} to Mount Quintaa`,
    where: p.zone ? `${ucFirst(name)} is in ${p.zone}.` : p.where ? `${p.where}.` : null,
    drive: drive.rows,
    facts:
      p.kind === 'area' && a
        ? [
            { label: 'Pin codes', value: a.pins },
            { label: 'Metro', value: a.metro },
          ].filter((r) => r.value)
        : p.kind === 'corridor'
          ? verified.sarjapur.facts.slice(0, 3).map((f) => ({ label: f.label, value: f.value, hint: f.source }))
          : p.pin
            ? [{ label: 'Pin code', value: p.pin }]
            : null,
    factsTitle: p.kind === 'corridor' ? 'Sarjapur Road today' : p.kind === 'area' && a ? `${a.short} at a glance` : `${ucFirst(name)} at a glance`,
    aroundTitle: `Around ${name}`,
    around: aroundGroups(p),
  }

  return {
    kind: p.kind,
    path: p.path,
    slug: p.slug,
    name,
    titleName: p.titleName, // a shorter name for the search title, where the full one is too long
    town: p.town, // a town around the estate: "Farm land for sale near X" in search
    placeKind: p.placeKind, // town / village / locality / landmark (the route research)
    area: p.area,
    noindex: p.noindex,
    facts: p.facts,
    title: fitting(
      [
        `Farmland Near ${titleCase(name)} | Rs ${RATE}/sq ft | Mount Quintaa`,
        `Farmland Near ${titleCase(name)} | Mount Quintaa`,
        `Farmland Near ${titleCase(name)}`,
      ],
      65
    ),
    h1: `Farmland near ${name}`,
    crumb: `Farmland near ${name}`,
    description: fitting(
      [
        `Farmland near ${name}: managed farm plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive.short}. Gated estate near Veppanapalli.`,
        `Farmland near ${name}: managed farm plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive.short}.`,
        `Farmland near ${name}: managed 10,000 sq ft farm plots at ₹${RATE}/sq ft near Veppanapalli.`,
      ],
      160
    ),
    intro,
    drive, // → the phone line (removed again once it's written)
    sections,
    near,
    faqs: dedupeFaqs(faqs),
  }
}
const isAreaId = (id) => !!areaById[id]
const isArea = (p) => p.kind === 'area'
const dedupeFaqs = (list) => list.filter((f, i) => f?.a && list.findIndex((g) => g.q === f.q) === i)

/** Every home on the Sarjapur map, grouped by stretch of the road (the map's zones), then the rest nearby. */
function homesByStretch() {
  const groups = new Map()
  const put = (key, order, title, h) => (groups.get(key) || groups.set(key, { order, title, list: [] }).get(key)).list.push(h)
  for (const h of homes) {
    if (h.at.zoneNo) put(`z${h.at.zoneNo}`, h.at.zoneNo, ucFirst(h.at.zone), h)
    else if (h.at.kind === 'corridor' || h.at.area === 'attibele') put('town', 5, 'Around Sarjapur town', h)
    else put('near', 6, 'Nearby, off the main road', h)
  }
  return {
    type: 'linkgroups',
    title: 'Homes along Sarjapur Road',
    sub: `${homes.length} communities on the map, by stretch of the road.`,
    groups: [...groups.values()].sort((x, y) => x.order - y.order).map((g) => ({ title: g.title, links: homeLinks(g.list) })),
  }
}

/** Questions Sarjapur Road residents ask - answered from the corridor facts, with their sources. */
const SARJAPUR_FAQS = () => {
  const f = (re) => verified.sarjapur.facts.find((x) => re.test(x.label))
  const metro = f(/metro/i)
  const strrOpen = f(/dobbaspet/i)
  const strrNext = f(/tamil nadu/i)
  return [
    metro && { q: 'Is there a metro to Sarjapur Road?', a: `Not yet. ${metro.value} (${metro.source}).` },
    strrOpen && strrNext && {
      q: 'Is the STRR open?',
      a: `Partly. Dobbaspet to Hoskote: ${lcFirst(strrOpen.value)} (${strrOpen.source}). Hoskote to the Tamil Nadu border, towards Hosur: ${lcFirst(strrNext.value)} (${strrNext.source}).`,
    },
  ].filter(Boolean)
}

const placePages = placeList.map((p) => add(placePage(p)))

/* ── a page for every home on the Sarjapur map (research.json) ── */
function homePage(h) {
  const at = h.at
  const drive = driveFor(at.drive || (isAreaId(at.area) || at.area === 'sarjapur-road' ? at.area : null), at)
  const a = at.drive ? null : areaById[at.area]
  const name = h.name
  const dev = devShort(h.developer)
  const where = at.kind === 'corridor' ? 'on Sarjapur Road' : /\bRoad$/.test(at.name) ? `on ${at.name}` : `in ${at.name}`
  const n = (x) => (Number.isInteger(x) ? fmt(x) : String(Math.round(x * 10) / 10))
  const rows = [
    h.developer && { label: 'Developer', value: h.developer.replace(/\s*\(.*?\)/g, '') },
    h.location && { label: 'Location', value: h.location },
    { label: 'Type', value: typeLabel(h.type) },
    h.configurations && { label: 'Homes', value: ucFirst(h.configurations) },
    h.show && h.sizes && { label: 'Home sizes', value: `${h.sizes} sq ft` },
    h.show && (h.acres || h.units) && { label: 'Size', value: [h.acres && `About ${n(h.acres)} acre${n(h.acres) === '1' ? '' : 's'}`, h.units && `about ${fmt(h.units)} homes`].filter(Boolean).join(', ') },
    ...(h.show ? (h.parts || []).filter((x) => x.units).map((x) => ({ label: typeLabel(x.type), value: `About ${fmt(x.units)} homes` })) : []),
    h.show && h.status && { label: 'Status', value: ucFirst(h.status) + (h.year ? `, ${h.year}` : '') },
  ].filter(Boolean)
  const sections = [
    {
      type: 'rows',
      title: `About ${name}`,
      rows,
      long: true,
      note: `From public listings, November 2026 - check the details with the developer. Mount Quintaa isn’t connected with ${name}.`,
    },
  ]
  if (h.show && h.highlights.length) sections.push({ type: 'list', title: `${name} in brief`, groups: [{ items: h.highlights }] })
  sections.push({ type: 'rows', title: `The drive from ${name}`, rows: drive.rows })
  const neighbours = (at.homes || []).filter((x) => x !== h)
  if (neighbours.length) sections.push({ type: 'links', title: `Also ${where}`, links: homeLinks(neighbours) })
  if (at.area === 'sarjapur-road' || at.kind === 'corridor')
    sections.push({
      type: 'compare',
      title: 'Land prices on Sarjapur Road',
      rows: [...verified.sarjapur.prices.slice(0, 2).map((x) => ({ label: x.label, value: x.value, hint: x.source })), { label: 'Mount Quintaa', value: `₹${RATE} per sq ft`, main: true }],
      note: 'Asking prices on property portals - not sale prices.',
    })
  else if (a) {
    const cmp = compareSection(a, `Prices on the ${a.short} side`)
    if (cmp) sections.push(cmp)
  }
  return {
    kind: 'home',
    path: placePath(h.slug),
    slug: h.slug,
    name,
    area: at.slug,
    noindex: !h.show, // one source or conflicting listings: kept out of Google until confirmed
    facts: rows.length,
    title: fitting([`Farmland Near ${name} | Rs ${RATE}/sq ft | Mount Quintaa`, `Farmland Near ${name} | Mount Quintaa`, `Farmland Near ${name}`], 65),
    h1: `Farmland near ${name}`,
    crumb: `Farmland near ${name}`,
    description: fitting(
      [
        `Live at ${name}? Managed farm plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli, ${drive.short}. Book a site visit.`,
        `Live at ${name}? Managed farm plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli, ${drive.short}.`,
        `Live at ${name}? Managed farm plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli.`,
      ],
      160
    ),
    intro: `${name} is ${typePhrase(h.type)}${dev ? ` by ${dev}` : ''} ${where}. For a weekend place of your own, Mount Quintaa is ${drive.leadIs || drive.lead}: ${TOTAL} managed farm plots of about 10,000 sq ft, at ₹${RATE} per sq ft.`,
    drive, // → the phone line
    sections,
    near: {
      title: `From ${name} to Mount Quintaa`,
      where: null,
      drive: drive.rows,
      facts: rows,
      factsTitle: `About ${name}`,
      factsNote: `From public listings, November 2026 - Mount Quintaa isn’t connected with ${name}.`,
      aroundTitle: `Also ${where}`,
      around: neighbours.filter((x) => x.show).length
        ? [{ title: 'Homes', items: neighbours.filter((x) => x.show).slice(0, AROUND_MAX).map((x) => ({ label: x.name, href: placePath(x.slug) })) }]
        : [],
    },
    faqs: dedupeFaqs([FAQ.placeDrive({ name }, drive), FAQ.price(), FAQ.visit()]),
  }
}
const homePages = homes.map((h) => add(homePage(h)))

/* ── landmark pages (landmarks.js): tech parks, schools, hospitals, malls and stations in the four areas the
   site focuses on - each with the drive and what's around it from the place it sits in ── */
const LANDMARK_OPENING = {
  office: (n, w, d) => `Work at ${n} ${w}? For a weekend place of your own, Mount Quintaa is ${d}.`,
  school: (n, w, d) => `${ucFirst(n)} is ${w}. For families around it looking for a weekend place, Mount Quintaa is ${d}.`,
  hospital: (n, w, d) => `${ucFirst(n)} is ${w}. If you live or work around it, Mount Quintaa is ${d}.`,
  station: (n, w, d) => `${ucFirst(n)} is ${w}. From around it, Mount Quintaa is ${d}.`,
  default: (n, w, d) => `Live near ${n}, ${w}? Mount Quintaa is ${d}.`,
}
const landmarkPages = LANDMARKS.map((L) => {
  const parent = places.get(L.at)
  if (!parent) throw new Error(`landmarks.js: "${L.slug}" sits in "${L.at}", which has no page`)
  const area = parent.kind === 'area' ? parent.slug : parent.kind === 'corridor' ? 'sarjapur-road' : parent.area
  const drive = driveFor(parent.drive || (isAreaId(area) || area === 'sarjapur-road' ? area : null), parent)
  const parentPage = byPath.get(parent.path)
  const around = [
    { title: 'The wider area', items: [{ label: parentPage.h1, href: parent.path }] },
    ...aroundGroups(parent, new Set([L.raw.toLowerCase(), L.name.toLowerCase()])),
  ].slice(0, 4)
  const facts = aroundCount(around) // the place it's in + what's around it
  const opening = (LANDMARK_OPENING[L.kind] || LANDMARK_OPENING.default)(L.name, L.where, drive.leadIs || drive.lead)
  return add({
    kind: 'landmark',
    landmarkKind: L.kind,
    path: placePath(L.slug),
    slug: L.slug,
    name: L.name,
    titleName: L.titleName,
    raw: L.raw,
    at: L.at,
    area,
    noindex: facts < MIN_FACTS,
    facts,
    h1: `Farmland near ${L.name}`,
    crumb: `Farmland near ${L.titleName || L.name}`,
    intro: `${opening} ${TOTAL} managed farm plots of about 10,000 sq ft beside a forest belt, at ₹${RATE} per sq ft.`,
    drive,
    sections: [],
    near: {
      title: `From ${L.name} to Mount Quintaa`,
      where: `${ucFirst(L.name)} is ${L.where}.`,
      drive: drive.rows,
      aroundTitle: `Around ${L.titleName || L.name}`,
      around,
    },
    faqs: dedupeFaqs([FAQ.placeDrive({ name: L.name }, drive), FAQ.price(), FAQ.visit()]),
  })
})

/* the two routes in the keyword list */
const placesMatching = (re) => placeList.filter((p) => p.kind !== 'area' && [...p.landmarks, ...p.notes, ...p.keys].some((t) => re.test(t.toLowerCase())))
const ecity = areaById['electronic-city']
const whitefield = areaById.whitefield
const hebbal = areaById.hebbal
const routePages = [
  add({
    kind: 'route',
    path: placePath('hosur-road-nh-44'),
    name: 'Hosur Road (NH-44)',
    keyword: 'farm plots on hosur road',
    title: `Farm Plots on Hosur Road (NH-44) | Rs ${RATE}/sq ft | Mount Quintaa`,
    h1: 'Farm plots on Hosur Road (NH-44)',
    crumb: 'Hosur Road (NH-44)',
    description: `Down Hosur Road (NH-44) past Attibele and Hosur to Shoolagiri - Mount Quintaa is about ${T.shoolagiri} on, near Veppanapalli. Farm plots at ₹${RATE}/sq ft.`,
    intro: `NH-44 leaves Bangalore as Hosur Road. Follow it past Electronic City, across the border at Attibele and on through Hosur to Shoolagiri - Mount Quintaa is about ${T.shoolagiri} from there, near Veppanapalli.`,
    drive: { phone: `about ${T.shoolagiri} on from Shoolagiri, on Hosur Road (NH-44)` },
    sections: [
      {
        type: 'rows',
        title: 'The drive down NH-44',
        rows: [
          ...(ecity ? [{ label: 'Electronic City to Shoolagiri', value: `${ecity.today.min} min`, hint: `Saturday morning${ecity.today.via ? `, via ${ecity.today.via}` : ''}` }] : []),
          { label: 'Attibele to Shoolagiri', value: `${attibele.today.min} min`, hint: 'Saturday morning' },
          { label: 'Shoolagiri to the estate', value: `About ${T.shoolagiri}` },
        ],
      },
      { type: 'links', title: 'Along Hosur Road', links: placesMatching(/hosur road|nh44|nh-44/).map((p) => ({ href: p.path, label: p.name })) },
    ],
    faqs: [FAQ.shoolagiri(), FAQ.price(), FAQ.visit()],
  }),
  add({
    kind: 'route',
    path: placePath('strr'),
    name: 'the STRR',
    keyword: 'farmland near strr',
    title: `Farmland Near the STRR (Satellite Town Ring Road) | Mount Quintaa`,
    h1: 'Farmland near the STRR',
    crumb: 'The STRR',
    description: `The Satellite Town Ring Road will cut the drive from East and North Bangalore to Mount Quintaa. Farm plots of about 10,000 sq ft at ₹${RATE}/sq ft.`,
    intro: `The Satellite Town Ring Road links Hoskote, east of Whitefield, with Anekal in the south. Once it opens, it cuts the drive to Shoolagiri for East and North Bangalore.`,
    drive: { phone: 'a quicker drive from East and North Bangalore once the STRR opens' },
    sections: [
      {
        type: 'rows',
        title: 'The drive, once the STRR opens',
        rows: [
          ...(whitefield?.later ? [{ label: 'Whitefield side to Shoolagiri', value: `About ${whitefield.later.min} min`, hint: `Today: ${whitefield.today.min} min` }] : []),
          ...(hebbal?.later ? [{ label: 'Hebbal side to Shoolagiri', value: `About ${hebbal.later.min} min`, hint: `Via ${hebbal.later.via}. Today: ${hebbal.today.min} min` }] : []),
          { label: 'Shoolagiri to the estate', value: `About ${T.shoolagiri}` },
        ],
      },
      {
        type: 'rows',
        title: 'Where the STRR stands',
        rows: verified.sarjapur.facts.filter((f) => /^STRR/.test(f.label)).map((f) => ({ label: ucFirst(f.label.replace(/^STRR,\s*/, '')), value: f.value, hint: f.source })),
        long: true,
      },
      { type: 'links', title: 'On the STRR', links: placesMatching(/strr/).map((p) => ({ href: p.path, label: p.name })) },
    ],
    faqs: [FAQ.drive(), FAQ.price(), FAQ.visit()],
  }),
]

// the routes' own section: the drive along them, and the pages of the places on them
for (const pg of routePages) {
  const [driveSec, ...rest] = pg.sections
  const links = rest.filter((s) => s.type === 'links' && s.links.length)
  const facts = rest.find((s) => s.type === 'rows')
  pg.near = {
    title: pg.path.endsWith('strr') ? 'The drive, once the STRR opens' : 'Down NH-44 to Mount Quintaa',
    where: null,
    drive: driveSec.rows,
    facts: facts?.rows || null,
    factsTitle: facts?.title,
    aroundTitle: links[0]?.title || '',
    around: links.map((s) => ({ title: 'Places', items: s.links.filter((l) => !byPath.get(l.href)?.noindex).slice(0, 8).map((l) => ({ label: l.label, href: l.href })) })),
  }
}

/* intent pages: their sections, FAQs and related pages */
for (const pg of [...intentPages, visitPage]) {
  pg.sections = pg.sectionIds.map((id) => SECTIONS[id]?.()).filter(Boolean)
  pg.faqs = dedupeFaqs(faqList(pg.faqIds))
  delete pg.sectionIds
  delete pg.faqIds
}

/* related links */
const linkTo = (pg) => ({ href: pg.path, label: pg.h1 })
const areaPages = AREA_ORDER.map((id) => byPath.get(placePath(id)))
const corridorPage = byPath.get(placePath('sarjapur-road'))
for (const pg of intentPages) {
  const siblings = intentPages.filter((o) => o.intent === pg.intent && o !== pg).slice(0, 4)
  pg.related = [
    { title: 'Also worth a look', links: siblings.map(linkTo) },
    { title: 'From your side of Bangalore', links: [...areaPages, corridorPage].map((a) => ({ href: a.path, label: a.h1 })) },
  ]
}
visitPage.related = [{ title: 'From your side of Bangalore', links: [...areaPages, corridorPage].map((a) => ({ href: a.path, label: a.h1 })) }]
for (const pg of placePages) {
  const children = placePages.filter((o) => o.area === pg.slug && o !== pg)
  const siblings = placePages.filter((o) => o.area === pg.area && o !== pg && o.kind !== 'area' && o.kind !== 'corridor')
  const parent = byPath.get(placePath(pg.area))
  const groups = []
  if (children.length) groups.push({ title: `Places on the ${pg.kind === 'corridor' ? 'Sarjapur Road' : areaById[pg.slug]?.short || pg.name} side`, links: children.map((c) => ({ href: c.path, label: c.name })) })
  if (parent && parent !== pg) groups.push({ title: 'The wider area', links: [{ href: parent.path, label: parent.h1 }] })
  if (siblings.length && !children.length) groups.push({ title: 'Nearby', links: siblings.slice(0, 8).map((s) => ({ href: s.path, label: s.name })) })
  const intentGroup = pg.area === 'whitefield' || pg.area === 'hebbal' ? 'Weekend homes' : 'Property investment'
  groups.push({ title: 'What buyers look for', links: intentPages.filter((i) => i.intent === intentGroup).slice(0, 4).map(linkTo) })
  pg.related = groups
}
for (const pg of routePages) pg.related = [{ title: 'From your side of Bangalore', links: areaPages.map((a) => ({ href: a.path, label: a.h1 })) }]
for (const pg of homePages) {
  const h = homes.find((x) => x.slug === pg.slug)
  const up = [byPath.get(placePath(h.at.slug)), corridorPage].filter((x, i, arr) => x && arr.indexOf(x) === i)
  pg.related = [
    { title: 'The wider area', links: up.map((x) => ({ href: x.path, label: x.h1 })) },
    { title: 'What buyers look for', links: intentPages.filter((i) => i.intent === 'Weekend homes').slice(0, 4).map(linkTo) },
  ]
}

/* "near me" pages - the searches Google answers from where the searcher is. Each shows the drive from every side
   of Bangalore and Hosur (the areas' own drive times), so a visitor finds theirs; the headline says "near you". */
const NEAR_ME = [
  {
    keyword: 'farmland near me',
    h1: 'Farmland near me',
    heroTitle: 'Farmland near you',
    titles: [`Farmland Near Me | ₹${RATE}/sq ft Managed Farm Plots`, `Farmland Near Me | Mount Quintaa`],
    intro: `Looking for farmland near you? Mount Quintaa’s ${TOTAL} managed farm plots, about 10,000 sq ft each at ₹${RATE} per sq ft, sit near Veppanapalli, ${T.krishnagiri} from Krishnagiri town. Here’s how far that is from your side of Bangalore and Hosur.`,
    description: `Farmland near you, from any side of Bangalore or Hosur: ${TOTAL} managed plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli. See your drive time.`,
  },
  {
    keyword: 'farm plots for sale near me',
    h1: 'Farm plots for sale near me',
    heroTitle: 'Farm plots for sale near you',
    titles: [`Farm Plots for Sale Near Me | ₹${RATE}/sq ft | Mount Quintaa`, `Farm Plots for Sale Near Me | Mount Quintaa`],
    intro: `Farm plots for sale, a weekend drive from you: ${TOTAL} managed plots of about 10,000 sq ft at the pre-launch rate of ₹${RATE} per sq ft, in a gated estate near Veppanapalli, Krishnagiri district. Find the drive from your side of the city below.`,
    description: `Farm plots for sale near you: ${TOTAL} managed plots of about 10,000 sq ft at ₹${RATE}/sq ft in a gated estate near Veppanapalli, Krishnagiri. Find your drive time.`,
  },
  {
    keyword: 'plots for sale near me',
    h1: 'Plots for sale near me',
    heroTitle: 'Plots for sale near you',
    titles: [`Plots for Sale Near Me | Farm Plots at ₹${RATE}/sq ft`, `Plots for Sale Near Me | Mount Quintaa`],
    intro: `Plots for sale near you, at a fraction of city prices: ${TOTAL} managed farm plots of about 10,000 sq ft at ₹${RATE} per sq ft near Veppanapalli, Krishnagiri district - with the drive from every side of Bangalore below.`,
    description: `Plots for sale near you at ₹${RATE}/sq ft: ${TOTAL} managed farm plots of about 10,000 sq ft near Veppanapalli, Krishnagiri. See the drive from your side.`,
  },
]
// the drive from every side: each area's Saturday-morning time to Shoolagiri, Sarjapur Road via Attibele, Hosur
const fromEverySide = () => [
  ...AREA_ORDER.map((id) => areaById[id]).map((a) => ({ label: `${a.short} side to Shoolagiri`, value: `${a.today.min} min`, hint: a.today.via ? `Saturday morning, via ${a.today.via}` : 'Saturday morning' })),
  { label: 'Sarjapur Road', value: 'Via Attibele', hint: `Then ${attibele.today.min} min to Shoolagiri` },
  ...(T.hosur ? [{ label: 'Hosur to the estate', value: T.hosur, hint: 'Via Bagalur and Berigai' }] : []),
  { label: 'Shoolagiri to the estate', value: `About ${T.shoolagiri}` },
]
const nearMePages = NEAR_ME.filter((n) => !MERGED[intentPath(slugify(n.keyword))]).map((n) =>
  add({
    kind: 'nearme',
    keyword: n.keyword,
    path: intentPath(slugify(n.keyword)),
    h1: n.h1,
    heroTitle: n.heroTitle,
    crumb: n.h1,
    titles: n.titles,
    description: n.description,
    intro: n.intro,
    sections: [],
    near: {
      title: 'How far it is from you',
      where: 'Saturday-morning drive times from each side of Bangalore to Shoolagiri - the estate is just past it.',
      drive: fromEverySide(),
      aroundTitle: 'Find your side',
      around: [
        { title: 'Sides of Bangalore', items: [...areaPages, corridorPage].map((a) => ({ label: a.name, href: a.path })) },
        { title: 'Along the way', items: [byPath.get(placePath('hosur')), ...routePages].filter(Boolean).map((p) => ({ label: p.name, href: p.path })) },
      ],
    },
    // (no general drive question: the page's own one gives the drive from every side)
    faqs: dedupeFaqs(faqList(['price', 'book', 'visit'])),
  })
)

/* the search keywords (Area research) - each one points at the page that answers it */
const KEYWORDS = research.search_demand_keywords.rows.map((r) => r.keyword_candidate)
function pageForPhrase(ph) {
  const t = ph.toLowerCase().trim()
  if (/near me\b/.test(t)) return nearMePages.find((n) => n.keyword === t) || nearMePages[0]
  if (/strr|satellite/.test(t)) return byPath.get(placePath('strr'))
  if (/hosur road|nh44|nh-44/.test(t)) return byPath.get(placePath('hosur-road-nh-44'))
  if (/site visit/.test(t)) return visitPage
  const intent = intentPages.find((i) => t.includes(i.keyword.toLowerCase()))
  if (intent) return intent
  let best = null
  for (const p of placeList)
    for (const k of p.keys)
      if (keyRe(k).test(t) && (!best || k.length > best.k.length)) best = { k, page: byPath.get(p.path) }
  return best?.page || null
}
for (const kw of KEYWORDS)
  for (const ph of kw.split(/\s*\/\s*/)) {
    const pg = pageForPhrase(ph)
    if (pg) (pg.keywords ||= []).push(ph.trim())
  }

/* the hub */
const indexed = (pgs) => pgs.filter((p) => !p.noindex)
const hubPage = {
  kind: 'hub',
  path: HUB,
  title: `Farmland Near Bangalore | Managed Farm Plots at Rs ${RATE}/sq ft | Mount Quintaa`,
  h1: HUB_LABEL,
  crumb: HUB_LABEL,
  description: `Managed farm plots near Bangalore at ₹${RATE}/sq ft: drive times, land prices and what’s nearby from every side of the city, plus plots for weekend homes and rental income.`,
  intro: `Mount Quintaa has ${TOTAL} managed farm plots of about 10,000 sq ft beside a forest belt near Veppanapalli, ${T.krishnagiri} from Krishnagiri town, at ₹${RATE} per sq ft. Find the drive, the prices and what’s around you, from your side of Bangalore.`,
  groups: [
    { title: 'From your side of Bangalore', links: [...areaPages, corridorPage].map((a) => ({ href: a.path, label: a.h1, hint: a.kind === 'area' ? `${areaById[a.slug].today.min} min to Shoolagiri` : 'Via Attibele and NH-44' })) },
    { title: 'Near where you work', links: indexed(placePages.filter((p) => p.kind === 'workplace')).map((p) => ({ href: p.path, label: p.name })) },
    { title: 'By locality', links: indexed(placePages.filter((p) => p.kind === 'locality')).map((p) => ({ href: p.path, label: p.name })) },
    { title: 'Near your home on Sarjapur Road', links: indexed(homePages).map((p) => ({ href: p.path, label: p.name })) },
    { title: 'By route', links: routePages.map((r) => ({ href: r.path, label: r.h1 })) },
    ...Object.keys(INTENT_DEFAULTS).map((intent) => ({ title: intent === 'Villa rental / Airbnb' ? 'Rental income and Airbnb' : intent, links: intentPages.filter((i) => i.intent === intent).map(linkTo) })),
    { title: 'Visit', links: [linkTo(visitPage)] },
  ].filter((g) => g.links.length),
  keywords: [],
}
for (const kw of KEYWORDS) for (const ph of kw.split(/\s*\/\s*/)) if (!pageForPhrase(ph)) hubPage.keywords.push(ph.trim())

/* the footer's "Farmland near Bangalore" block: the pages in Google in eight sectors ("From your side of
   Bangalore", "Near where you work"…), four links each - on every page the four most related to it
   (components/layout/Footer.jsx picks them). app/(site)/layout.jsx hands it, compact:
     sectors the sector titles, in order
     links   every page in Google, sector by sector, the most-searched first in each - { h: path, l: short label
             under its sector ("Electronic City"), g: sector, a: group (side of Bangalore / Sarjapur Road / the
             intent), s: locality (homes and the locality they're in), t: 1 = a main area }
     ctx     every pSEO page's own group and locality - { path: [a, s] } - so related ones can be found */
/* the names in each page's "around" that have a page of their own become links - a landmark, a home, a place
   (pages in Google only; never the page itself). Every name starts with a capital, as a line of its own. */
const pageByName = new Map()
for (const pg of [...placePages, ...homePages, ...landmarkPages])
  if (!pg.noindex) for (const n of [pg.name, pg.raw]) if (n) pageByName.set(n.toLowerCase(), pg.path)
const landmarkKeys = landmarkPages.filter((pg) => !pg.noindex).map((pg) => [pg.raw.toLowerCase(), pg.path])
const pathForName = (label) => {
  const t = label.toLowerCase()
  return pageByName.get(t) || landmarkKeys.find(([k]) => t.startsWith(`${k} `))?.[1] // "Phoenix Marketcity area"
}
for (const pg of list_) {
  if (!pg.near) continue
  for (const g of pg.near.around)
    for (const it of g.items) {
      it.label = ucFirst(it.label)
      const href = it.href || pathForName(it.label)
      if (href && href !== pg.path) it.href = href
      else delete it.href
    }
}

/* ── each place page's own facts, as questions in its FAQ - not a section of their own (the owner wants the page
   to look like the landing page). Closed until tapped, but in the HTML and in the FAQ schema, so search engines
   and AI answers read all of it; the nearby places with a page of their own are linked under the answer.
   The drive question is already there (FAQ.placeDrive) - these go right after it: where it is, what's near it,
   a home's details, the drive from every side (the "near me" pages). ── */
// rows as sentences: "Attibele to Shoolagiri: 35-45 min (Saturday morning, via NH-44)." - the small linking words
// lower case mid-sentence ("about 30 min", "via Attibele (then 35-45 min …)"); names keep their capitals
const midSentence = (s) => String(s).replace(/^(About|Via|At|Then|Down|By|Once) /, (w) => w.toLowerCase())
const rowsText = (rows) => rows.map((r) => `${r.label}: ${midSentence(r.value)}${r.hint ? ` (${midSentence(r.hint)})` : ''}`).join('. ') + '.'
const listOf = (names) => names.join(names.some((n) => n.includes(',')) ? '; ' : ', ')
const linksOf = (groups) =>
  groups
    .flatMap((g) => g.items)
    .filter((i) => i.href)
    .filter((i, k, all) => all.findIndex((x) => x.href === i.href) === k)
    .slice(0, 8)
    .map(({ label, href }) => ({ label, href }))
for (const pg of list_) {
  const n = pg.near
  if (!n) continue
  const extra = []
  const around = n.around.filter((g) => g.items.length)
  if (pg.kind === 'nearme') {
    extra.push({ q: 'How far is Mount Quintaa from my side of Bangalore?', a: `${n.where} ${rowsText(n.drive)}`, links: linksOf(around), linksLabel: 'Your side' })
  } else if (pg.kind === 'route') {
    extra.push({ q: pg.path.endsWith('strr') ? 'How much quicker will the drive be once the STRR opens?' : 'How long is the drive down NH-44?', a: rowsText(n.drive) })
    if (n.facts?.length) extra.push({ q: 'Where does the STRR stand today?', a: rowsText(n.facts) })
    if (around.length) extra.push({ q: `Which places are ${lcFirst(n.aroundTitle)}?`, a: `${around.flatMap((g) => g.items.map((i) => i.label)).join(', ')}.`, links: linksOf(around) })
  } else if (pg.kind === 'home') {
    if (n.facts?.length) extra.push({ q: `What are the homes at ${pg.name} like?`, a: `${rowsText(n.facts)} ${n.factsNote}` })
    if (around.length)
      extra.push({ q: `Which other homes are near ${pg.name}?`, a: `${around.flatMap((g) => g.items.map((i) => i.label)).join(', ')} - ${lcFirst(n.aroundTitle)}.`, links: linksOf(around) })
  } else if (pg.kind !== 'corridor') {
    // where it is: the line, then a locality's pin code or an area's pin codes and metro
    const where = [n.where, n.facts?.length ? rowsText(n.facts) : null].filter(Boolean).join(' ')
    if (where) extra.push({ q: `Where is ${pg.name}?`, a: where })
    // what's near it, group by group (a landmark's "wider area" is only the link to its place's page)
    const groups = around.filter((g) => g.title !== 'The wider area')
    if (groups.length)
      extra.push({
        q: `What’s near ${pg.titleName || pg.name}?`,
        a: groups.map((g) => `${g.title}: ${listOf(g.items.map((i) => i.label))}.`).join(' '),
        links: linksOf(around),
      })
  } else if (around.length) {
    extra.push({ q: 'What’s along Sarjapur Road?', a: around.map((g) => `${g.title}: ${g.items.map((i) => i.label).join(', ')}.`).join(' '), links: linksOf(around) })
  }
  for (const f of extra) if (!f.links?.length) delete f.links
  // after the drive question (or first, on the "near me" pages, which have none)
  const at = pg.kind === 'nearme' ? 0 : 1
  pg.faqs = dedupeFaqs([...pg.faqs.slice(0, at), ...extra, ...pg.faqs.slice(at)])
}

const homeOf = new Map(homePages.map((pg) => [pg, homes.find((h) => h.slug === pg.slug)]))
const groupOf = (pg) => {
  if (pg.kind === 'intent' || pg.kind === 'visit') return [`i:${pg.intent || 'visit'}`, null]
  if (pg.kind === 'nearme') return ['i:nearme', null]
  if (pg.kind === 'route') return ['route', null]
  if (pg.kind === 'landmark') return [pg.area, pg.at] // its side of Bangalore, and the place it sits in
  if (pg.kind === 'home') {
    const at = homeOf.get(pg).at
    return [at.kind === 'corridor' ? 'sarjapur-road' : at.area || 'sarjapur-road', at.slug]
  }
  if (pg.kind === 'area' || pg.kind === 'corridor') return [pg.slug, pg.slug]
  return [pg.area, pg.slug]
}
const MAIN = new Set([...areaPages, corridorPage, byPath.get(placePath('hosur'))])
const footerPages = [
  ...MAIN,
  ...routePages,
  ...placePages.filter((p) => p.kind === 'workplace'),
  ...placePages.filter((p) => p.kind === 'locality').sort((a, b) => a.name.localeCompare(b.name)),
  ...homePages,
  ...intentPages,
  visitPage,
  ...nearMePages,
  ...landmarkPages.filter((p) => p.landmarkKind === 'office'), // the offices sit with "Near where you work"
].filter((p, i, all) => p && !p.noindex && all.indexOf(p) === i)
const FOOTER_SECTORS = [
  'From your side of Bangalore',
  'Getting there',
  'Near where you work',
  'By locality',
  'Near your home',
  'Investment',
  'Weekend homes',
  'Rental income and Airbnb',
]
const INTENT_SECTOR = { 'Property investment': 5, 'Weekend homes': 6, 'Villa rental / Airbnb': 7 }
const hosurPage = byPath.get(placePath('hosur'))
const sectorOf = (pg) => {
  if (pg.kind === 'area' || pg.kind === 'corridor') return 0
  if (pg.kind === 'route' || pg.kind === 'visit' || pg.kind === 'nearme' || pg === hosurPage) return 1
  if (pg.kind === 'workplace' || pg.kind === 'landmark') return 2
  if (pg.kind === 'locality') return 3
  if (pg.kind === 'home') return 4
  return INTENT_SECTOR[pg.intent] ?? 5
}
// the sector heading says what kind of place it is, so the link is just the place ("Electronic City");
// the search pages keep their own phrase ("Farm plots near Bangalore for investment")
const FOOTER_LABEL = { 'sarjapur-road': 'Sarjapur' } // the Sarjapur Road page reads just "Sarjapur" in the footer
const shortOf = (pg) => {
  const l =
    (pg.kind === 'corridor' && FOOTER_LABEL[pg.slug]) ||
    (pg.kind === 'visit' ? 'Site visit from Bangalore' : pg.kind === 'intent' || pg.kind === 'nearme' ? pg.h1 : pg.kind === 'route' ? pg.crumb : pg.kind === 'landmark' ? pg.titleName || pg.name : pg.name || pg.h1)
  return l[0].toUpperCase() + l.slice(1) // "the Outer Ring Road tech parks" starts a line here
}
const searchedFirst = (pg) => (pg.keywords?.length ? 0 : 1) // what the research's search-demand list points at
// "From your side of Bangalore" in a set order: Sarjapur Road among the first four, Hebbal and Manyata fifth;
// "Getting there": Hosur, the two routes and the site visit first, the "near me" pages after them; in "Near
// where you work", the landmark offices after the tech-park pages (they surface on their own area's pages)
const SIDE_ORDER = ['electronic-city', 'attibele', 'whitefield', 'sarjapur-road', 'hebbal']
const sideRank = (pg) => {
  const g = sectorOf(pg)
  if (g === 0) return SIDE_ORDER.indexOf(pg.slug) + 1 || 99
  if (g === 1) return pg.kind === 'nearme' ? 2 : 1
  if (g === 2) return pg.kind === 'landmark' ? 2 : 1
  return 0
}
const footerLinks = footerPages
  .map((pg, i) => ({ pg, i, g: sectorOf(pg) }))
  .sort((x, y) => x.g - y.g || sideRank(x.pg) - sideRank(y.pg) || searchedFirst(x.pg) - searchedFirst(y.pg) || x.i - y.i)
  .map(({ pg, g }) => {
    const [a, s] = groupOf(pg)
    return { h: pg.path, l: shortOf(pg), g, a, ...(s && { s }), ...(MAIN.has(pg) && { t: 1 }) }
  })
// packed into one short text (lib/footerPack.js): this list is in every page's HTML, and as objects it was ~36 KB
export const pseoFooter = pack({
  title: HUB_LABEL,
  sectors: FOOTER_SECTORS,
  links: footerLinks,
  // pages in `links` carry their own group; this is only for the rest (kept out of Google) and the hub
  ctx: Object.fromEntries(
    list_
      .filter((pg) => !footerPages.includes(pg))
      .map((pg) => [pg.path, groupOf(pg)])
      .concat([[HUB, ['hub', null]]])
  ),
})

/* the hero headline - the home page's "Managed farm plots near Hosur and Bangalore", with each page's own
   place in it ("…near Electronic City", "…near Sobha Neopolis"). Pages built around a search (investment,
   weekend homes, rentals) keep their own keyword headline. Links and breadcrumbs keep "Farmland near …". */
const NEAR_KINDS = new Set(['area', 'corridor', 'locality', 'workplace', 'home', 'landmark'])
// phones get one short line under the headline, as the home hero does (the full line stays in the HTML)
const firstSentence = (s) => (s.match(/^(.+?[.!?])\s/) || [null, s])[1]
const phoneLine = (drive) => `${TOTAL} managed farm plots near Veppanapalli at ₹${RATE} per sq ft - ${drive.phone}.`
for (const pg of list_) {
  if (NEAR_KINDS.has(pg.kind)) pg.heroTitle = `Managed farm plots near ${pg.name}`
  else if (pg.kind === 'route') pg.heroTitle = pg.path.endsWith('strr') ? 'Managed farm plots near the STRR' : 'Managed farm plots on Hosur Road (NH-44)'
  pg.introShort = pg.drive ? phoneLine(pg.drive) : firstSentence(pg.intro)
  pg.driveMeta = pg.drive?.meta
  delete pg.drive
}
hubPage.heroTitle = 'Managed farm plots near Bangalore'
// a place page's question in the words people search (copy.js PLACE_FAQS), after its drive question
for (const [slug, list] of Object.entries(PLACE_FAQS)) {
  const pg = byPath.get(placePath(slug))
  if (!pg || !pg.driveMeta) continue
  const vars = { name: pg.titleName || pg.name, drive: pg.driveMeta }
  const add = list.map((f) => ({ q: fill(f.q, vars), a: fill(f.a, vars) }))
  pg.faqs = dedupeFaqs([...pg.faqs.slice(0, 1), ...add, ...pg.faqs.slice(1)])
}
hubPage.introShort = `${TOTAL} managed farm plots near Veppanapalli at ₹${RATE} per sq ft - the drive and prices from your side of Bangalore.`

/* every farmland page is the landing page (views/Home.jsx → Landing) with its own headline, line and questions;
   a place page's `near` facts are among those questions (where it is, what's near it, a home's details). The
   other things each page builds in `sections` (prices, homes by stretch…) are not shown. */

/* ── search titles and descriptions (what Google shows): the search phrase first, the page's own fact
   (drive time, land prices) + the price + an action; titles within 60 characters, descriptions 120-155 ── */
const SITE = 'Mount Quintaa'
const T60 = (options) => fitting(options, 60)
const D155 = (options) => fitting(options, 155)
const BOOK = ' Book a site visit.'
const sjPlot = verified.sarjapur.prices.find((x) => /plots/i.test(x.label))?.value.replace(/^about\s*/, '').replace(/ per sq ft$/, '/sq ft')
const strrNow = (re) => verified.sarjapur.facts.find((x) => re.test(x.label))
/** The meta titles from the JSON, tidied: ₹ for "Rs", the brand in full where it fits. */
const tidyTitle = (t) => {
  const s = t.replace(/\bRs\.?\s?/g, '₹')
  const full = s.replace(/\|\s*MQ$/, `| ${SITE}`)
  return full.length <= 60 ? full : s
}
function metaFor(pg) {
  const name = pg.name
  const drive = pg.driveMeta
  switch (pg.kind) {
    case 'area':
    case 'locality':
    case 'workplace':
    case 'corridor': {
      const t = pg.titleName || titleCase(name)
      if (pg.town) {
        // what people type for the towns around the estate: "farm land for sale in Krishnagiri"
        const lead = `Farm land for sale near ${name}: ${TOTAL} managed plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive}.`
        return {
          title: PLACE_TITLES[pg.slug] ? fill(PLACE_TITLES[pg.slug]) : T60([`Farm Land for Sale near ${t} | ₹${RATE}/sq ft | ${SITE}`, `Farm Land for Sale near ${t} | ${SITE}`, `Farm Land for Sale near ${t}`]),
          description: D155([lead + BOOK, lead, `Farm land for sale near ${name}: managed plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli.`]),
        }
      }
      const lead =
        pg.kind === 'corridor' && sjPlot
          ? `Farmland near Sarjapur Road: ${TOTAL} managed plots at ₹${RATE}/sq ft, against about ${sjPlot} for Sarjapur plots - ${drive}.`
          : `Farmland near ${name}: ${TOTAL} managed plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive}.`
      return {
        title: T60([`Farmland Near ${t} | ₹${RATE}/sq ft | ${SITE}`, `Farmland Near ${t} | ${SITE}`, `Farmland Near ${t}`]),
        description: D155([lead + BOOK, lead, `Farmland near ${name}: managed plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive}.`, `Farmland near ${name}: managed 10,000 sq ft plots at ₹${RATE}/sq ft near Veppanapalli.`]),
      }
    }
    case 'home': {
      const lead = `Live at ${name}? Own a weekend farm plot of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli - ${drive}.`
      return {
        title: T60([`Farmland Near ${name} | ₹${RATE}/sq ft | ${SITE}`, `Farmland Near ${name} | ${SITE}`, `Farmland Near ${name}`]),
        description: D155([
          lead + BOOK,
          lead,
          `Live at ${name}? Farm plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive}.`,
          `Live at ${name}? Weekend farm plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli.`,
        ]),
      }
    }
    case 'route':
      return pg.path.endsWith('strr')
        ? {
            title: T60([`Farmland Near the STRR | ₹${RATE}/sq ft | ${SITE}`, `Farmland Near the STRR | ${SITE}`]),
            description: D155([
              `Farm plots near the Satellite Town Ring Road: Dobbaspet to Hoskote ${lcFirst(strrNow(/dobbaspet/i)?.value || 'is open')}, the Hosur side next. Plots at ₹${RATE}/sq ft.`,
              `Farm plots near the Satellite Town Ring Road (STRR), which will cut the drive from East and North Bangalore. Plots at ₹${RATE}/sq ft.`,
            ]),
          }
        : {
            title: T60([`Farm Plots on Hosur Road (NH-44) | ₹${RATE}/sq ft | ${SITE}`, `Farm Plots on Hosur Road (NH-44) | ${SITE}`]),
            description: D155([
              `Down Hosur Road (NH-44) past Attibele and Hosur to Shoolagiri - Mount Quintaa is about ${T.shoolagiri} on, near Veppanapalli. Farm plots at ₹${RATE}/sq ft.${BOOK}`,
              `Down Hosur Road (NH-44) past Attibele and Hosur to Shoolagiri - Mount Quintaa is about ${T.shoolagiri} on, near Veppanapalli. Farm plots at ₹${RATE}/sq ft.`,
            ]),
          }
    case 'landmark': {
      const t = pg.titleName || ucFirst(name)
      const ask = pg.landmarkKind === 'office' ? `Work at ${name}?` : pg.landmarkKind === 'school' ? `Family near ${name}?` : `Live near ${name}?`
      const lead = `${ask} Own a weekend farm plot of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli - ${drive}.`
      return {
        title: T60([`Farmland Near ${t} | ₹${RATE}/sq ft | ${SITE}`, `Farmland Near ${t} | ${SITE}`, `Farmland Near ${t}`]),
        description: D155([lead + BOOK, lead, `${ask} Weekend farm plots of about 10,000 sq ft at ₹${RATE}/sq ft, ${drive}.`, `Farmland near ${t}: managed farm plots of about 10,000 sq ft at ₹${RATE}/sq ft near Veppanapalli.`]),
      }
    }
    case 'nearme':
      return { title: T60(pg.titles), description: D155([pg.description + BOOK, pg.description]) }
    case 'visit':
      return {
        title: T60([`Site Visit from Bangalore with Free Pickup | ${SITE}`, `Farmland Site Visit from Bangalore | ${SITE}`]),
        description: D155([
          `Visit Mount Quintaa any day, ${HOURS}, with free pickup on request - walk the plots and internal roads and meet the team. Book your visit.`,
          `Visit Mount Quintaa any day, ${HOURS}, with free pickup on request. Walk the plots and meet the team.`,
        ]),
      }
    default: // the search pages: the JSON's meta titles, the descriptions from copy.js
      return { title: tidyTitle(pg.title), description: D155([pg.description + BOOK, pg.description]) }
  }
}
for (const pg of list_) Object.assign(pg, metaFor(pg))
// the guide to every page - it names areas and budgets, so it doesn't compete with the page made for
// "farmland near Bangalore" itself (agricultural-land-for-sale-near-bangalore)
hubPage.title = `Farmland Near Bangalore by Area: Drive Times & Prices`
hubPage.description = D155([
  `Managed farm plots near Bangalore at ₹${RATE}/sq ft: the drive, land prices and what’s nearby from Electronic City, Whitefield, Sarjapur Road and more.`,
  `Managed farm plots near Bangalore at ₹${RATE}/sq ft: the drive, land prices and what’s nearby from every side of the city.`,
])

/* ───────────────────────── register: metadata, sitemap, breadcrumbs, FAQ schema ───────────────────────── */
// last updated: the research date for pages built on it (homes, Sarjapur Road), the JSON's date for the rest
const MODIFIED = { data: source.generated_on, research: verified.asOf }
// (no page shows a list of links any more - the hub's list was removed - so no CollectionPage / ItemList)
// the hub answers the questions people ask about managed farmland in general
// the towns around the estate, each with its own page ("Farm land for sale near X") - linked from the hub and the
// Shoolagiri page, the two pages people from those towns land on first
const NEAREST = ['krishnagiri', 'veppanapalli', 'nirmalvadi', 'berigai', 'bagalur', 'hosur', 'bargur', 'kuppam', 'rayakottai', 'thally']
const near = (p) => (NEAREST.indexOf(p.slug) + 1 || 99)
const townPages = placePages.filter((p) => p.town && !p.noindex && (p.placeKind === 'town' || p.placeKind === 'village')).sort((a, b) => near(a) - near(b))
const townsFaq = {
  q: 'Which towns are near Mount Quintaa?',
  a: `Mount Quintaa is at Nirmalvadi, near Veppanapalli in Krishnagiri district, Tamil Nadu - ${T.krishnagiri} from Krishnagiri town, about ${T.shoolagiri} from Shoolagiri and ${T.hosur} from Hosur.${
    townPages.length > 1 ? ` Towns and villages around it with a page of their own: ${townPages.map((p) => p.name).join(', ')}.` : ''
  }`,
  ...(townPages.length && { links: townPages.slice(0, 8).map((p) => ({ label: p.name, href: p.path })), linksLabel: 'Farm land near' }),
}
hubPage.faqs = dedupeFaqs([...faqList(['whatManaged', 'goodInvestment', 'checkProject', 'nri', 'landDocs']), townsFaq, ...faqList(['price', 'visit'])])
const shoolagiriPage = byPath.get('/farmland/farm-plots-for-sale-shoolagiri')
if (shoolagiriPage) shoolagiriPage.faqs = dedupeFaqs([...shoolagiriPage.faqs.slice(0, 1), townsFaq, ...shoolagiriPage.faqs.slice(1)])
pages[HUB] = {
  title: hubPage.title,
  description: hubPage.description,
  crumb: HUB_LABEL,
  priority: '0.8',
  keywords: hubPage.keywords,
  pseo: true,
  modified: MODIFIED.research,
  faqs: hubPage.faqs,
}
for (const pg of list_)
  pages[pg.path] = {
    title: pg.title,
    description: pg.description,
    crumb: pg.crumb,
    parent: { label: HUB_LABEL, path: HUB },
    priority: pg.kind === 'intent' || pg.kind === 'nearme' || pg.kind === 'area' || pg.kind === 'corridor' ? '0.7' : '0.6',
    noindex: !!pg.noindex,
    faqs: pg.faqs,
    keywords: pg.keywords,
    pseo: true,
    modified: pg.kind === 'home' || pg.kind === 'corridor' ? MODIFIED.research : MODIFIED.data,
  }

export const pseoHub = hubPage
export const pseoPages = list_
/** The drive facts every page is built on - for /llms.txt (app/llms.txt/route.js), so it says what the pages say. */
export const pseoDrive = {
  estate: { hosur: T.hosur, krishnagiri: T.krishnagiri, shoolagiri: T.shoolagiri },
  sides: AREA_ORDER.map((id) => areaById[id]).map((a) => ({ name: a.short, min: a.today.min, via: a.today.via || null, later: a.later?.min || null })),
  attibele: attibele.today.min,
}
export const getPseoPage = (path) => byPath.get(path) || null
export const pseoSlugs = (prefix) => list_.filter((p) => p.path.startsWith(`${prefix}/`)).map((p) => p.path.slice(prefix.length + 1))
