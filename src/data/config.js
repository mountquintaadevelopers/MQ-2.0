/**
 * ═════════════════════════════════════════════════════════════════════════════
 *  MOUNT QUINTAA - SITE CONFIG (the ONLY file you need to edit for content)
 *
 *  Brand & contact (NAP) · SEO per route · analytics IDs · navigation · every section's
 *  copy · stats · plots · FAQs · testimonials · social links · RERA/DTCP numbers.
 *
 *  ▸ Search for "PLACEHOLDER" to find every value that must be replaced before launch.
 *  ▸ Images: put files in /public/images and set the path. Leave null to keep the
 *    clearly-labelled placeholder. Always write a natural, descriptive `alt`.
 * ═════════════════════════════════════════════════════════════════════════════
 */

/* ──────────────────────────────── BRAND, CONTACT (NAP) ─────────────────────────────── */

export const site = {
  name: 'Mount Quintaa',
  legalName: 'Mount Quintaa', // PLACEHOLDER - registered company name
  url: 'https://www.mountquintaa.com', // production origin, no trailing slash
  tagline: 'Managed farm plots beside a forest belt, a short drive from Hosur.',
  seoFooterLine: 'Managed farm plots near Veppanapalli, Krishnagiri, Tamil Nadu - a weekend drive from Hosur and Bangalore.',
  themeColor: '#1d1e1c',
  /* Official logo artwork (public/images/brand, cut from the stacked logo): the mark and the wordmark,
     each in the original colours and a cream version for dark backgrounds; mq-logo = the full stacked logo. */
  logo: {
    mark: '/images/brand/mq-mark.webp',
    markLight: '/images/brand/mq-mark-light.webp',
    wordmark: '/images/brand/mq-wordmark.webp',
    wordmarkLight: '/images/brand/mq-wordmark-light.webp',
    full: '/images/brand/mq-logo.webp',
    fullLight: '/images/brand/mq-logo-light.webp',
    alt: 'Mount Quintaa logo',
  },
  schemaLogo: '/images/brand/mq-logo.png', // the stacked logo, used in Organization schema
  defaultOgImage: '/og-image.jpg', // PLACEHOLDER - replace with a real 1200×630 photo

  /* Name, Address, Phone - rendered from here EVERYWHERE (header, footer, schema, contact). */
  contact: {
    phoneDisplay: '+91 91487 58264',
    phoneE164: '+919148758264',
    whatsappNumber: '919148758264',
    whatsappMessage: "Hi, I'm interested in Mount Quintaa farm plots.",
    // Catalogue p. 28: "Chat on WhatsApp · Chatbot" - a separate automated number (the advisor is above)
    whatsappBot: { number: '919741222351', display: '+91 97412 22351', label: 'WhatsApp chatbot' },
    email: 'support@mountquintaa.com',
    address: {
      street: 'P4J6+2C4, near Veppanapalli', // Plus Code + landmark
      locality: 'Nirmalvadi',
      region: 'Tamil Nadu',
      regionCode: 'IN-TN',
      postalCode: '635121',
      country: 'IN',
    },
    hours: { opens: '09:30', closes: '18:30', display: 'Visits daily 9:30 AM-6:30 PM' },
  },

  /* PLACEHOLDER - set exact site-entrance coordinates. Until then maps use `query`,
     and geo meta tags / schema geo are omitted (better than publishing wrong numbers). */
  map: { query: 'Veppanapalli, Krishnagiri, Tamil Nadu 635121', lat: null, lng: null, zoom: 12 },

  legal: {
    reraNumber: '[PLACEHOLDER]', // shown as text, never an image
    dtcpNumber: '[PLACEHOLDER]', // the owner does NOT want DTCP shown or mentioned anywhere on the site (2 Dec 2026) - leave as is
    disclaimer:
      'Images, layouts and specifications shown are indicative and for representation only. Plot sizes, prices and availability are subject to change without notice. Please refer to the agreement of sale and approved plans for final details. This website does not constitute an offer or contract.',
  },

  /* PLACEHOLDER - confirm real profile URLs. Set any to null to hide it (and drop it from schema sameAs). */
  social: {
    instagram: 'https://www.instagram.com/mountquintaa',
    facebook: 'https://www.facebook.com/mountquintaa',
    youtube: 'https://www.youtube.com/@mountquintaa',
    linkedin: null, // hidden (footer + schema sameAs)
  },

  downloads: {
    brochure: { href: '/downloads/mount-quintaa-brochure.pdf', filename: 'Mount-Quintaa-Brochure.pdf' }, // PLACEHOLDER PDF
    priceSheet: { href: '/downloads/mount-quintaa-price-sheet.pdf', filename: 'Mount-Quintaa-Price-Sheet.pdf' }, // PLACEHOLDER PDF
  },

  /* Lead delivery. Prefer the NEXT_PUBLIC_LEAD_WEBHOOK_URL env var (see .env.example). */
  leads: { webhookUrl: '' },

  /* PLACEHOLDER - analytics & verification. Empty = not loaded. Snippets are rendered by components/seo/Analytics.jsx. */
  analytics: {
    gtmContainerId: '', // e.g. 'GTM-XXXXXXX'
    ga4MeasurementId: '', // e.g. 'G-XXXXXXXXXX' (skip if GA4 is configured inside GTM)
    googleAdsId: 'AW-18597333023', // Google Ads tag (gtag.js) - remarketing and conversions
    googleAdsLeadLabel: '2GJqCMTNgMAdEJ-Q86NF', // the "Submit lead forms" conversion (AW-…/<label>) - sent when a form is sent
    metaPixelId: '2964198677297865', // Meta (Facebook / Instagram) Pixel
    googleSiteVerification: '', // Search Console HTML-tag token
  },

  /* The timed "Book a Site Visit" popup (components/layout/ExitIntent.jsx): opens `firstDelaySeconds` after
     the page loads, and only `maxPerPageLoad` times - once: closed, it doesn't come back (a refresh starts over).
     (`againAfterSeconds` is the gap before a next showing - unused while maxPerPageLoad is 1.)
     Never once the visitor has sent any form this visit, or booked a visit from this browser. On phones too. */
  exitIntent: { enabled: true, firstDelaySeconds: 15, againAfterSeconds: 30, maxPerPageLoad: 1 },
}

/** Returns the value only if it's real - "[PLACEHOLDER]", "XXXX" and empty values give null, so
    unconfirmed facts (RERA / DTCP numbers…) are simply left off the page instead of shown as blanks. */
export const known = (v) => (v && !/PLACEHOLDER|^\[|X{3,}/i.test(String(v)) ? v : null)

/** One formatted address string - use this, never retype the address. */
export const fullAddress = () => {
  const a = site.contact.address
  return `${a.street}, ${a.locality}, ${a.region} ${a.postalCode}`
}

/* ─────────────────────────────────── NAVIGATION ─────────────────────────────────── */

export const nav = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Site Walk', to: '/site-walk' }, // the guided walk along the Phase 1 plan (its own page)
  { label: 'View Plots', to: '/view-plots' },
]

/** `action` entries open the lead modal instead of navigating. */
export const footerLinks = {
  quick: [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Site Walk', to: '/site-walk' },
    { label: 'Blog', to: '/blog' },
    { label: 'Contact', to: '/contact' },
  ],
  project: [
    { label: 'View Plots', to: '/view-plots' },
    { label: 'Farmland near Bangalore', to: '/farmland' }, // the hub of the pSEO pages - Google finds them from here
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms & Conditions', to: '/terms' },
  ],
  legal: [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms', to: '/terms' },
  ],
}

/* ───────────────────────────────── SEO PER ROUTE ───────────────────────────────── */
/* Titles: the search phrase first, "| Mount Quintaa" last, within 60 characters (Google cuts longer ones).
   Descriptions: 120-155 characters, the page's own fact + the price + an action - Google shows its own
   snippet when a description is missing, too long or off the point. Descriptions that quote the plot data
   (counts, sizes, price) are set below the plots, from the data itself. */
/* Every route that exists is listed here; the prerender step builds one HTML file and
   one sitemap entry per key. `crumb` = breadcrumb label (null for home). */

export const pages = {
  '/': {
    title: 'Managed Farm Plots near Bangalore & Hosur | Mount Quintaa',
    description: '', // from the plot data - below the plots
    crumb: null,
    priority: '1.0',
  },
  '/about': {
    title: 'About Mount Quintaa | Managed Farmland near Bangalore',
    description:
      'Why Mount Quintaa chose 14 acres beside a forest belt near Veppanapalli, what Phase 1 holds and how buying a managed farm plot works, step by step.',
    crumb: 'About',
    priority: '0.7',
  },
  '/site-walk': {
    title: 'Site Walk: Tour Phase 1 Stop by Stop | Mount Quintaa',
    description:
      'Walk the Mount Quintaa site visit route before you come - from the gated entrance down to the lake, every stop a lettered point on the Phase 1 master plan.',
    crumb: 'Site Walk',
    priority: '0.7',
  },
  '/view-plots': {
    title: 'Plot Map: 33 Farm Plots near Hosur | Mount Quintaa',
    description: '', // from the plot data - below the plots
    crumb: 'View Plots',
    priority: '0.8',
  },
  '/amenities': {
    title: 'Amenities: Clubhouse, Pool & Pond | Mount Quintaa',
    description:
      'Twelve amenities for your weekends: a 5,425 sq ft clubhouse with stays, a pool, a pond with kayaking, turf and a kids’ play area, in a gated estate.',
    crumb: 'Amenities',
    priority: '0.7',
  },
  '/gallery': {
    title: 'Gallery: Villa Designs, the Land & Films | Mount Quintaa',
    description:
      'Villa designs you could build, the countryside around Veppanapalli and drone films of Phase 1 - see Mount Quintaa from home before you visit.',
    crumb: 'Gallery',
    priority: '0.6',
  },
  '/virtual-tour': {
    title: '360° Virtual Tour of Mount Quintaa Farm Plots',
    description: 'Walk the Mount Quintaa farm plots in 360° from anywhere - then book a site visit to see them in person.',
    crumb: 'Virtual Tour',
    priority: '0.7',
    noindex: true, // until virtualTour.embedUrl is set
  },
  '/blog': {
    title: 'Farmland Guides & News | Mount Quintaa Blog',
    description: 'Guides on buying farmland near Bangalore and Hosur, building weekend homes and earning rental income from a farm plot.',
    crumb: 'Blog',
    priority: '0.6',
    noindex: true, // until the first articles are published
  },
  '/contact': {
    title: 'Contact & Book a Site Visit | Mount Quintaa',
    description:
      'Book a site visit to Mount Quintaa near Veppanapalli, Krishnagiri - daily, 9:30 AM-6:30 PM, free pickup on request. Call +91 91487 58264.',
    crumb: 'Contact',
    priority: '0.8',
  },
  '/legal-documents': {
    title: 'Legal Documents & Approvals | Mount Quintaa',
    // no RERA / DTCP numbers until they're confirmed (site.legal)
    description:
      'Title deeds, the encumbrance certificate and layout approval for Mount Quintaa Phase 1 - with your lawyer within 15 days of booking, before any further payment.',
    crumb: 'Legal Documents',
    priority: '0.6',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Mount Quintaa',
    description: 'How Mount Quintaa collects, uses and protects the details you share through this website - forms, site-visit requests and the chat.',
    crumb: 'Privacy Policy',
    priority: '0.2',
  },
  '/terms': {
    title: 'Terms and Conditions | Mount Quintaa',
    description: 'The terms for using the Mount Quintaa website: the information shown, prices and availability, bookings, contacting you, links to other sites and governing law.',
    crumb: 'Terms',
    priority: '0.2',
  },
}

/* ─────────────────────────────────── PRICING & PLOTS ─────────────────────────────────── */

export const pricing = {
  /* Plot prices are NOT shown anywhere in the master plan & availability section (they're given on
     request / on the price sheet). pricePerSqft is kept only for the meta description, the price FAQ
     and the structured data - remove it there too if prices should be hidden site-wide. */
  pricePerSqft: 530, // pre-launch rate, ₹ per sq ft (was ₹499 until 27 Nov 2026) - every price on the site comes from this
  label: 'Pre-launch',
  currency: 'INR',
  /* How a plot is reserved and paid for - from the official "Client Payment Schedule".
     Shown in the plots section, on every plot page, the About page and the FAQ. */
  reservation: {
    advance: 50000, // ₹ booking amount - blocks the plot; adjusted against the total at final settlement
    totalDays: 75, // booking → registration
    steps: [
      { when: 'Day 0', title: 'Book your plot', pay: '₹50,000 advance', text: 'The booking amount blocks your chosen plot in your name.' },
      {
        when: 'Day 1-15',
        title: 'Legal verification',
        pay: 'No payment',
        text: 'Legal documents are handed over for your lawyer to verify.',
      },
      {
        when: 'Day 15',
        title: 'Legal clearance',
        pay: '22% of plot value',
        text: 'Once your lawyer clears the documents (less the ₹50,000 advance).',
      },
      { when: 'Day 35-40', title: 'Second instalment', pay: '30%', text: 'The second instalment of the plot value.' },
      { when: 'Day 55-60', title: 'Third instalment', pay: '20%', text: 'The third instalment of the plot value.' },
      { when: 'Day 75', title: 'Registration', pay: '28% balance', text: 'The balance is paid and the plot is registered in your name.' },
    ],
    flexible: 'Need more time to arrange funds? The instalment dates can be adjusted to suit you, by mutual agreement with Mount Quintaa.',
    corpus: 'The corpus fund is collected after sales, at the final handover event.',
  },
  /* Catalogue ch. 03 "Pricing & Offers" - shown on the About page.
     NOTE: the catalogue says the balance is due "within 45 days"; the official Client Payment
     Schedule (used everywhere on the site) says 75 days from booking to registration. The site
     follows the payment schedule - confirm with the sales team and edit `reservation` if that changed. */
  offer: {
    eyebrow: 'Pre-launch price',
    note: 'Secure your preferred plot at the exclusive pre-launch rate before the next price revision.',
    whyTitle: 'Early owners, better choices.',
    why: [
      '₹530 / sq ft pre-launch price',
      'Choose your preferred facing',
      'Better choice of premium locations',
      'Early plot selection priority',
      '₹50,000 booking amount to block your plot',
      'Registration at the end of the 75-day payment schedule',
      'Limited Phase 1 inventory',
    ],
    cta: 'Get latest price',
  },
}

/* Catalogue ch. 02 "Three ways to own your land" - every plot is approx. 10,000 sq ft. */
export const plotFacings = [
  { code: 'A', title: 'North facing', text: '10,000 sq ft plot with a north-facing frontage.', mark: 'N' },
  { code: 'B', title: 'East facing', text: '10,000 sq ft plot with an east-facing frontage.', mark: 'E' },
  { code: 'C', title: 'Premium location', text: '10,000 sq ft plot in a premium location within the project.', mark: '★' },
]

export const plotStatuses = {
  available: { label: 'Available', color: '#4F7A5A' },
  reserved: { label: 'Reserved', color: '#b5a285' },
  sold: { label: 'Sold', color: '#9A9A96' },
}

/* The real Phase 1 master plan. Plot hotspots (`shape.points`) are traced in the original 577×817 image's
   pixel coordinates. If you replace the image with a higher-resolution version,
   scale the points by the same factor (or re-trace them). */
export const masterPlan = {
  /* Cleaned plan (legend + logo removed, empty left margin cropped). The original full image is kept
     alongside as phase-1-master-plan.png. Plot outlines and markers stay in the ORIGINAL image's
     pixel coordinates; viewBox is the crop window (x 95-577) so they line up with the cleaned image. */
  image: '/images/master-plan/phase-1-plan-clean.webp',
  imageFallback: '/images/master-plan/phase-1-plan-clean.webp',
  // the plan turned a quarter (entrance on the left), for wide layouts - About
  imageWide: '/images/master-plan/phase-1-plan-wide-1600.webp',
  imageWideSrcSet: '/images/master-plan/phase-1-plan-wide-900.webp 900w, /images/master-plan/phase-1-plan-wide-1600.webp 1600w',
  /* High-resolution version of the same cleaned plan (from the catalogue's 1624×2296 master plan),
     used where the plan is shown large (View Plots). Same crop, so the same coordinates apply.
     1357w is the catalogue's native resolution; 1800w and 2714w are Lanczos upscales with light
     sharpening, for Retina screens and the zoomed plot pages. */
  imageHdSrcSet:
    '/images/master-plan/phase-1-plan-hd-900.webp 900w, /images/master-plan/phase-1-plan-hd.webp 1357w, /images/master-plan/phase-1-plan-hd-1800.webp 1800w, /images/master-plan/phase-1-plan-hd-2714.webp 2714w',
  /* Animated overlays on the View Plots plan, traced in the same plan coordinates:
     light flowing down the existing nala, and lights travelling the internal roads. */
  stream:
    'M485.8 265.1 L450.3 281.1 L421.9 298.9 L405.9 316.7 L397 341.6 L391.7 370.1 L385.6 398.5 L379.2 427 L372.1 459 L359.7 494.6 L340.2 526.6 L313.5 549.8 L283.3 565.8 L256.7 580 L238.9 601.4 L222.9 626.3 L201.6 654.7',
  roads: [
    'M249.6 5.3 L249.6 62.3 L262 67.6 L340.2 76.5 L354.4 89 L354.4 106.8 L343.7 117.4 L340.2 142.3 L331.3 177.9 L318.8 220.6 L322.4 245.5 L340.2 254.4 L329.5 320.3 L317.1 373.6 L304.6 427 L290.4 480.4 L276.2 523.1 L262 551.5 L242.4 565.8 L247.8 583.6 L254.9 612 L244.2 651.2 L233.6 690.3 L286.9 697.4 L340.2 708.1 L340.2 740.1 L329.5 790',
    'M315.3 234.9 L272.6 234.9 L262 249.1 L244.2 291.8 L222.9 341.6 L201.6 384.3 L189.2 393.2',
  ],
  width: 482,
  height: 817,
  viewBox: '95 0 482 817',
  phaseAcres: 14, // catalogue: "14 Acres · 33 Plots"
  clubhouseSqft: 5425, // catalogue: "Club House 5,425 Sq. Ft. with Stay"
  totalPlots: 33,
  // Lettered amenity markers printed on the plan (hover/tap for a label).
  markers: [
    { id: 'A', label: 'Entrance', x: 367, y: 79 },
    { id: 'B', label: 'Park 1', x: 316, y: 106 },
    { id: 'C', label: 'Turf', x: 400, y: 128 },
    { id: 'D', label: 'Park 2', x: 263, y: 236 },
    { id: 'E', label: 'Cottages', x: 397, y: 277 },
    { id: 'F', label: 'Club House', x: 422, y: 279 },
    { id: 'G', label: 'Swimming Pool', x: 397, y: 298 },
    { id: 'H', label: 'Park 3', x: 281, y: 537 },
    { id: 'I', label: 'Bridge', x: 262, y: 584 },
    { id: 'J', label: 'Kayaking', x: 205, y: 668 },
  ],
}

/**
 * PHASE 1 PLOTS - sizes as printed on the master plan (sq ft).
 * PLACEHOLDER - `status` values are samples; `facing` is null until confirmed from the approved layout.
 * Optional per plot: `premiumPerSqft` (e.g. stream-side) - added to the base rate in every price view.
 */
export const plots = [
  {
    id: '1',
    size: 8321,
    facing: null,
    status: 'available',
    features: ['Near Park 1'],
    shape: { points: '280,140 281,135 284,121 287,116 293,115 302,115 330,120 335,141 335,147 332,157 318,160 285,145 280,142' },
  },
  {
    id: '2',
    size: 9412,
    facing: null,
    status: 'sold',
    features: ['Near turf'],
    shape: { points: '345,159 348,151 352,146 365,135 379,136 389,137 397,142 403,146 403,157 400,166 397,172 387,174 371,173' },
  },
  {
    id: '3',
    size: 10008,
    facing: null,
    status: 'available',
    shape: { points: '264,172 276,151 282,149 330,160 325,184 321,196 306,195 268,181 264,173' },
  },
  {
    id: '4',
    size: 10074,
    facing: null,
    status: 'reserved',
    shape: { points: '336,194 342,173 374,171 393,182 397,185 399,189 394,205 383,212 363,210 343,201 338,198' },
  },
  {
    id: '5',
    size: 9808,
    facing: null,
    status: 'available',
    features: ['Near Park 2'],
    shape: { points: '258,218 259,211 260,206 262,199 264,193 287,195 297,196 318,205 312,227 308,233 291,233 263,224' },
  },
  {
    id: '6',
    size: 9940,
    facing: null,
    status: 'sold',
    shape: { points: '326,229 328,221 332,206 338,205 381,215 400,252 398,257 366,253 347,249 338,245 326,232' },
  },
  {
    id: '7',
    size: 10416,
    facing: null,
    status: 'available',
    shape: { points: '249,301 272,255 275,251 283,248 293,249 297,253 295,268 288,297 282,311 277,314 250,304' },
  },
  {
    id: '8',
    size: 9963,
    facing: null,
    status: 'available',
    shape: { points: '223,352 237,324 244,311 248,310 274,316 278,329 262,362 258,366 224,356' },
  },
  {
    id: '9',
    size: 10456,
    facing: null,
    status: 'available',
    shape: { points: '209,379 221,367 255,371 248,400 240,416 223,409 217,405 213,401 210,397 209,393' },
  },
  {
    id: '10',
    size: 11157,
    facing: null,
    status: 'sold',
    shape: { points: '289,313 292,289 294,274 306,251 327,257 336,263 329,294 322,320 318,321 295,315' },
  },
  {
    id: '11',
    size: 10217,
    facing: null,
    status: 'available',
    shape: { points: '267,364 268,358 285,320 315,329 318,335 310,374 302,380 274,369 267,365' },
  },
  {
    id: '12',
    size: 11055,
    facing: null,
    status: 'reserved',
    shape: {
      points:
        '246,411 261,386 266,379 270,378 286,380 301,383 304,386 303,395 299,411 295,424 293,428 289,431 279,430 267,427 257,422 248,417',
    },
  },
  {
    id: '13',
    size: 8628,
    facing: null,
    status: 'available',
    shape: { points: '233,428 234,421 238,419 290,437 291,441 286,461 274,462 266,461 235,453 233,429' },
  },
  {
    id: '14',
    size: 9921,
    facing: null,
    status: 'available',
    shape: { points: '222,488 223,476 232,459 247,460 274,467 283,471 276,504 263,503 228,495 222,489' },
  },
  {
    id: '15',
    size: 9980,
    facing: null,
    status: 'available',
    shape: { points: '208,522 216,495 228,497 269,507 273,510 272,515 269,525 266,532 261,540 220,529 209,525' },
  },
  {
    id: '16',
    size: 9840,
    facing: null,
    status: 'available',
    shape: { points: '185,568 191,551 195,541 203,530 239,538 252,542 256,545 250,550 232,563 222,570 212,575 207,575 197,574 186,570' },
  },
  {
    id: '17',
    size: 9838,
    facing: null,
    status: 'available',
    features: ['Lake-side'],
    shape: { points: '146,625 153,617 180,588 207,585 217,585 212,599 198,626 177,636 149,632' },
  },
  {
    id: '18',
    size: 10317,
    facing: null,
    status: 'sold',
    features: ['Stream-side'],
    shape: { points: '343,295 346,283 349,272 360,263 390,272 399,312 392,314 351,305 343,297' },
  },
  {
    id: '19',
    size: 9993,
    facing: null,
    status: 'available',
    features: ['Stream-side'],
    shape: { points: '334,328 338,314 343,307 363,310 390,318 394,321 393,338 387,348 379,349 353,343 339,338 334,334' },
  },
  {
    id: '20',
    size: 10091,
    facing: null,
    status: 'available',
    features: ['Stream-side'],
    shape: { points: '324,366 330,343 337,344 363,351 377,355 382,362 383,367 382,376 381,381 377,385 372,387 364,389 331,378 324,371' },
  },
  {
    id: '21',
    size: 10018,
    facing: null,
    status: 'reserved',
    features: ['Stream-side'],
    shape: { points: '314,406 319,386 325,381 330,381 343,383 371,391 375,395 378,408 374,418 361,424 320,412 316,409' },
  },
  {
    id: '22',
    size: 10015,
    facing: null,
    status: 'available',
    features: ['Stream-side'],
    shape: { points: '305,440 311,416 315,415 360,424 366,436 364,456 357,459 326,459 314,450 305,442' },
  },
  {
    id: '23',
    size: 9992,
    facing: null,
    status: 'available',
    features: ['Stream-side'],
    shape: { points: '295,479 296,474 300,456 308,453 313,453 356,464 360,469 357,486 354,492 340,494 304,485 295,480' },
  },
  {
    id: '24',
    size: 9902,
    facing: null,
    status: 'available',
    features: ['Stream-side', 'Near Park 3'],
    shape: { points: '285,517 286,513 291,494 293,489 305,488 327,495 332,497 339,502 329,522 317,532 302,537 285,521' },
  },
  {
    id: '25',
    size: 10006,
    facing: null,
    status: 'sold',
    features: ['Near bridge'],
    shape: { points: '247,644 265,620 279,618 298,617 302,618 314,623 295,660 266,654 253,651 247,645' },
  },
  {
    id: '26',
    size: 9477,
    facing: null,
    status: 'available',
    features: ['Lake-side'],
    shape: { points: '240,673 247,656 286,660 290,663 294,678 280,698 245,693 240,692' },
  },
  {
    id: '27',
    size: 9496,
    facing: null,
    status: 'available',
    shape: { points: '289,692 299,667 303,664 322,664 334,665 338,666 343,671 342,683 332,697 327,702 320,702 309,701 291,699 289,695' },
  },
  {
    id: '28',
    size: 9761,
    facing: null,
    status: 'reserved',
    shape: { points: '303,649 308,636 317,624 324,622 332,621 338,621 350,622 362,628 355,661 346,665 304,658 303,653' },
  },
  {
    id: '29',
    size: 9849,
    facing: null,
    status: 'available',
    shape: { points: '365,663 370,651 381,641 408,657 422,668 431,678 411,684 402,683 374,676 368,674 365,667' },
  },
  {
    id: '30',
    size: 10609,
    facing: null,
    status: 'available',
    shape: { points: '345,725 350,701 353,694 360,684 365,680 396,682 400,684 408,689 410,695 372,724 357,731 353,730 345,726' },
  },
  {
    id: '31',
    size: 9277,
    facing: null,
    status: 'sold',
    shape: { points: '283,756 294,726 302,714 309,714 324,715 331,716 335,717 337,722 331,748 320,757 309,758 283,759' },
  },
  {
    id: '32',
    size: 9907,
    facing: null,
    status: 'available',
    shape: { points: '237,768 254,728 260,716 272,709 291,711 288,730 284,748 278,764 242,770' },
  },
  {
    id: '33',
    size: 8727,
    facing: null,
    status: 'reserved',
    features: ['Lake-side'],
    shape: { points: '208,731 210,717 214,703 227,703 254,706 249,740 240,752 236,757 226,757 208,732' },
  },
]

/** Rate for a plot (base pre-launch rate + any plot premium). */
export const plotRate = (plot) => pricing.pricePerSqft + (plot.premiumPerSqft || 0)
export const plotPrice = (plot) => plot.size * plotRate(plot)
export const plotsRemaining = () => plots.filter((p) => p.status === 'available').length

/* ──────────────────────────────── VIEW PLOTS ──────────────────────────────── */
/* Colour-coded categories on the "View Plots" map (and badges on each plot page).
   Colours: premium = gold, mountain view = slate blue; sold = grey and reserved = light grey
   always win over a category colour.
   PLACEHOLDER - these lists are SAMPLES based on the plan (stream / lake / park-side; northern &
   eastern edges). Replace them with the plots sales actually designates. */
export const plotCategories = {
  premium: {
    label: 'Premium plots',
    short: 'Premium',
    color: '#b5a285',
    plots: ['1', '5', '17', '18', '19', '20', '21', '22', '23', '24', '26', '33'],
  },
  mountain: {
    label: 'Mountain view',
    short: 'Mountain view',
    color: '#4C7FA8',
    plots: ['1', '2', '3', '4', '6', '18', '19', '29', '30'],
  },
}

/* The 12 amenities from the Mount Quintaa catalogue, shown on every plot page.
   `at`: where it is on the master plan - a marker id (A-J) or {x, y} in plan coordinates - used to
   show how far it is from each plot. null = not marked on the plan yet (PLACEHOLDER: add when known). */
export const estateAmenities = [
  {
    name: 'Clubhouse + Stay',
    icon: 'clubhouse',
    at: 'F',
    text: 'A 5,425 sq ft clubhouse with comfortable stay facilities - for weekend getaways, family gatherings and celebrations.',
  },
  { name: 'Swimming Pool', icon: 'droplets', at: 'G', text: 'A dedicated pool for relaxation, recreation and family time.' },
  { name: 'Fragrance Garden', icon: 'leaf', at: null, text: 'A landscaped garden of fragrant plants - a refreshing, sensory walk.' },
  {
    name: 'Natural Pond',
    icon: 'droplets',
    at: 'J',
    text: 'A serene water feature (with kayaking) that sets the estate’s calm, natural mood.',
  },
  {
    name: 'Landscaped Gazebo',
    icon: 'trees',
    at: null,
    text: 'An outdoor space to sit back, enjoy nature and spend time with family and friends.',
  },
  {
    name: 'Signature Roundabout',
    icon: 'route',
    at: { x: 347, y: 126 },
    text: 'A landscaped roundabout - the estate’s internal landmark.',
  },
  { name: 'Premium Turf', icon: 'footprints', at: 'C', text: 'A dedicated turf for sports, recreation and outdoor activities.' },
  { name: 'Kids’ Play Area', icon: 'kids', at: null, text: 'A safe, dedicated outdoor play zone for children.' },
  { name: 'Mini Supermarket', icon: 'home', at: null, text: 'Everyday essentials inside the community - no drive needed for the basics.' },
  { name: 'Dedicated Water Tank', icon: 'droplets', at: null, text: 'Planned water infrastructure for the estate’s utility needs.' },
  { name: 'Internal Road Connectivity', icon: 'route', at: null, text: 'Well-planned internal roads to every plot.' },
  { name: 'Grand Entrance Arch', icon: 'landmark', at: 'A', text: 'A distinctive entrance arch - a premium first impression.' },
]

/* Places around Mount Quintaa (from the catalogue + the site team), shown on every plot page.
   Distances are from the estate entrance by road; "time" is a typical drive. */
export const nearby = {
  groups: [
    {
      id: 'shopping',
      title: 'Supermarkets & shopping',
      items: [
        { name: 'Mini Supermarket - inside Mount Quintaa', time: 'On site' },
        { name: 'Krishnagiri town - shopping, healthcare, education', time: '25 min' },
        { name: 'Hosur - commercial & industrial hub', time: '75 min' },
      ],
    },
    {
      id: 'hospitals',
      title: 'Hospitals & healthcare',
      items: [
        { name: 'Nearest hospital', time: '2 min' },
        { name: 'Government Hospital, Shoolagiri', time: '30 min' },
        { name: 'Sri Saravana Hospital', time: '30 min' },
        { name: 'Surya Multispeciality Hospitals', time: '50 min' },
        { name: 'Kauvery Hospital', time: '55 min' },
      ],
    },
    {
      id: 'schools',
      title: 'Schools & education',
      items: [
        { name: 'Nearest school', time: '5 min' },
        { name: 'New Little Flower Matric. Hr. Sec. School' },
        { name: 'Vailankanni Matric. Hr. Sec. School' },
        { name: 'St. Mary’s English School', tag: 'ICSE' },
        { name: 'John Marie Memorial Matric School' },
        { name: 'Sri Gurukulam Secondary School' },
        { name: 'Nalanda International Public School' },
        { name: 'Advaith International Academy' },
        { name: 'Mathakondapalli Model School' },
        { name: 'The Suman Nirmal Minda School' },
        { name: 'Green Valley Matric. Hr. Sec. School', tag: 'CBSE' },
      ],
    },
    {
      id: 'dining',
      title: 'Dining & lifestyle',
      items: [
        { name: 'The Hayloft Kitchen', time: '20 min' },
        { name: 'McDonald’s', time: '25 min' },
        { name: 'Cafe Coffee Day', time: '25 min' },
        { name: 'Shri Krishna Inn', time: '25 min' },
        { name: 'Frozen Bottle', time: '25 min' },
        { name: 'KFC', time: '20 min' },
        { name: 'Shree Sarvana Bhavan Veg', time: '25 min' },
        { name: 'Sree Sarvana Bhavan', time: '25 min' },
        { name: 'Starbucks', time: '30 min' },
        { name: 'Namma Veedu Vasanta', time: '30 min' },
      ],
    },
    {
      id: 'weekend',
      title: 'Weekend & tourist spots',
      items: [
        { name: 'Shoolagiri-Chinnar Reservoir / Dam', time: '20 min', q: 'Chinnar Dam, Shoolagiri, Tamil Nadu' },
        { name: 'Avathanapatti Lake & Children’s Park', time: '30 min' },
        { name: 'Kelavarapalli Dam', time: '45 min' },
        { name: 'Krishnagiri Dam & Dam Park', time: '45 min' },
        { name: 'Krishnagiri Fort', time: '60 min' },
        { name: 'Rayakottai Fort', time: '60 min' },
        { name: 'Thali - scenic hill & valley', time: '60 min' },
      ],
    },
    {
      id: 'travel',
      title: 'Travel & connectivity',
      items: [
        // the estate is near Veppanapalli, not on NH-44: Shoolagiri (on NH-44) is about 30 min away (confirmed 2 Dec 2026)
        { name: 'Shoolagiri town', time: '30 min' },
        { name: 'Krishnagiri town', time: '25 min' },
        { name: 'Hosur', time: '75 min' },
        { name: 'Hosur Railway Station', q: 'Hosur Railway Station, Hosur, Tamil Nadu' },
        // the area research's Saturday-morning drive: 50-70 min to Shoolagiri, then about 30 min to the gate
        { name: 'Bengaluru - Electronic City', time: '80-100 min', q: 'Electronic City, Bengaluru, Karnataka' },
        { name: 'Kempegowda International Airport', time: '165 min', q: 'Kempegowda International Airport, Bengaluru' },
      ],
    },
  ],
}

/** URL of a plot's own page. */
export const plotPath = (plot) => `/view-plots/plot-${plot.id}`

/** The longest option that fits (a title in 60 characters, a description in 155). */
const fitMeta = (options, max) => options.find((o) => o.length <= max) || options[options.length - 1]
// where the estate is, in one short phrase: near Veppanapalli, so many minutes from Krishnagiri town
const KRISHNAGIRI_TIME = nearby.groups.flatMap((g) => g.items).find((i) => /^Krishnagiri town$/.test(i.name))?.time || '25 min'
const WHERE_META = `near Veppanapalli, ${KRISHNAGIRI_TIME} from Krishnagiri`
const RATE_META = `₹${pricing.pricePerSqft}/sq ft`
const ADVANCE_META = `₹${pricing.reservation.advance.toLocaleString('en-IN')}`

// One prerendered page per plot (SEO title/description + breadcrumb + sitemap). The description quotes
// only what the plan shows - size and position - not the sample statuses or categories (PLACEHOLDER above).
for (const p of plots) {
  const size = p.size.toLocaleString('en-IN')
  const where = p.features?.length ? p.features.map((f) => f.charAt(0).toLowerCase() + f.slice(1)).join(' and ') : null
  pages[plotPath(p)] = {
    title: `Plot ${p.id}: ${size} sq ft Farm Plot near Hosur | Mount Quintaa`,
    description: fitMeta(
      [
        `Plot ${p.id} at Mount Quintaa: ${size} sq ft${where ? `, ${where},` : ''} in Phase 1, ${WHERE_META}. ${RATE_META} pre-launch - reserve with ${ADVANCE_META}.`,
        `Plot ${p.id} at Mount Quintaa: ${size} sq ft in Phase 1, ${WHERE_META}. ${RATE_META} pre-launch - reserve with ${ADVANCE_META}.`,
      ],
      155
    ),
    crumb: `Plot ${p.id}`,
    parent: { label: 'View Plots', path: '/view-plots' },
    priority: '0.5',
  }
}

// Core-page descriptions that quote the plot data (so they can't drift from it)
{
  const sizes = plots.map((p) => p.size)
  const span = `${Math.min(...sizes).toLocaleString('en-IN')}-${Math.max(...sizes).toLocaleString('en-IN')} sq ft`
  const total = masterPlan.totalPlots
  // What Google shows under the home page's title: one clean sentence that answers "farm plots near Bangalore"
  // (what, where and the price - said once), then the scarcity. Under 155 characters, so it isn't cut.
  pages['/'].description = `Own a managed farm plot near Bangalore and Hosur at ${RATE_META} pre-launch - about 10,000 sq ft beside a forest belt ${WHERE_META}. Only ${total} plots.`
  pages['/view-plots'].description = `See all ${total} Phase 1 plots on the master plan, ${span} each, and tap any plot for its size, its position on the estate and what’s around it.`}

/* ────────────────────────────────────── HERO ────────────────────────────────────── */

export const hero = {
  eyebrow: 'Managed Farm Estates - Krishnagiri, Tamil Nadu',
  h1: 'Managed farm plots near Hosur and Bangalore', // the page's ONLY <h1>
  // the same H1, split for the two-line title style (uppercase heading line + sub-heading line)
  h1Main: 'Managed Farm Plots',
  h1Sub: 'near Hosur & Bangalore',
  tagline: 'Own the Land. Live the Weekend.', // styled subheading, not a heading
  // Hero rotating line: "Own the land. Live the …" - words cycle (first one is in the static HTML).
  taglineLead: 'Own the land.',
  rotatingWords: ['Enjoy the lifestyle.', 'Build memories.'],
  subtext:
    'Thirty-three plots of about 10,000 sq ft on 14 acres near Veppanapalli, Krishnagiri, with a clubhouse you can stay at, a pool and a pond. A place for slow weekends with your family.',
  subtextShort: 'Thirty-three farm plots near Veppanapalli, with a clubhouse, a pool and a pond.', // phones
  // the films in the hero laptop (YouTube - from the Mount Quintaa channel). The first plays on its own
  // (muted, on a loop, with a sound button); the rest sit as thumbnails under the laptop and play in it
  // when picked. `id` = the YouTube video ID; `label` = the short name under the thumbnail;
  // `title` = the full title (for screen readers). For a perfectly clean picture (no YouTube titles,
  // buttons or captions at all), add the film's own file: `mp4: '/videos/name.mp4'` (put the file in
  // public/videos/ - download it from YouTube Studio). Add, remove or reorder freely.
  films: [
    { id: 'moULmDvvphE', label: 'Weekend homes', title: 'Mount Quintaa Farmland Plots Near Shoolagiri | Farmland Weekend Homes' },
    { id: 'JEncCjPMiyI', label: 'Estate walk', title: 'Walk Through Mount Quintaa Farmland | On-Ground Project Overview Near Shoolagiri' },
    { id: 'HhOcCzQ6jGs', label: 'Plot sizes', title: 'Explore Farmland Plot Sizes at Mount Quintaa | Find Your Ideal Weekend Home Plot Near Shoolagiri' },
    { id: '5w1DInbiWYw', label: 'Internal roads', title: 'Mount Quintaa Farmland Layout & Internal Roads | Explore the Project Infrastructure Near Shoolagiri' },
    { id: 'tyvGrr234h0', label: 'Aerial view', title: 'Explore Mount Quintaa from Above | Aerial Drone View of Farmland Plots Near Shoolagiri' },
  ],
  // short paragraph at the right of the hero's bottom row
  aside: 'A private estate at Nirmalvadi, beside a reserve forest - open land, a lake and a clubhouse with stay, 25 min from Krishnagiri.',
  // Hero eyebrow + slideshow of LUXURY VILLAS - the kind of weekend home you could build on a plot.
  // ILLUSTRATIVE ONLY (free Unsplash photos & renders of villas elsewhere; slidesNote says so on the page).
  // Slide 1 paints first; the others load after the page has loaded.
  kicker: 'Phase 1 - Nirmalvadi, Tamil Nadu',
  /* Light "card row" hero: one card per planned amenity, shown with REPRESENTATIVE stock photos
     (real photographs, not of the estate) until the real shoot. `cardsNote` is no longer shown on the
     page; the footer disclaimer (site.legal.disclaimer) covers representative imagery.
     The middle card starts in colour; hovering / auto-advance moves the spotlight. */
  cardsNote: 'Representative images, planned for Phase 1',
  cards: [
    {
      image: '/images/stock/amenity-lux-kids-800.webp',
      title: 'Kids’ play area',
      sub: 'Safe outdoor play',
      alt: 'Wooden climbing frame with rope bridges in a sandy play area among trees',
    },
    {
      image: '/images/stock/amenity-gate-800.webp',
      title: 'Grand entrance arch',
      sub: 'The way in',
      alt: 'Country road running between fields towards the horizon at dawn',
    },
    {
      image: '/images/stock/villa-palms-800.webp',
      title: 'Swimming pool',
      sub: 'Beside the clubhouse',
      alt: 'Long tiled swimming pool with loungers and palm trees beside a villa',
    },
    {
      image: '/images/stock/amenity-lux-gazebo-800.webp',
      title: 'Landscaped gazebo',
      sub: 'Sit out on the lawns',
      alt: 'Carved wooden gazebo above a garden pond with stepping stones and flowering shrubs',
    },
    {
      image: '/images/stock/amenity-lux-clubhouse-800.webp',
      title: 'Clubhouse + stay',
      sub: '5,425 sq ft with stay',
      alt: 'Bright clubhouse lounge with armchairs and floor-to-ceiling windows',
    },
    {
      image: '/images/stock/amenity-lux-pond-800.webp',
      title: 'Natural pond',
      sub: 'With kayaking',
      alt: 'Pink lotus flowers among lily pads on still, dark water',
    },
    {
      image: '/images/stock/amenity-lux-turf-800.webp',
      title: 'Premium turf',
      sub: 'Sports & outdoor play',
      alt: 'Floodlit grass sports field at night',
    },
    {
      image: '/images/stock/amenity-lux-garden-800.webp',
      title: 'Fragrance garden',
      sub: 'A sensory walk',
      alt: 'Close-up of lavender flowers in soft light',
    },
    {
      image: '/images/stock/amenity-lux-roundabout-800.webp',
      title: 'Signature roundabout',
      sub: 'The estate’s landmark',
      alt: 'Aerial view of a landscaped roundabout ringed with palm trees',
    },
  ],
  // strip under the cards (real places + road distances from the estate - see `location`)
  nearTitle: 'Everyday places, a short drive away',
  slidesNote: 'Illustrative villa designs',
  slides: [
    {
      image: '/images/stock/villa-thatch-1920.webp',
      imageAvif: '/images/stock/villa-thatch-1920.avif',
      imageMobile: '/images/stock/villa-thatch-mobile.webp',
      imageMobileAvif: '/images/stock/villa-thatch-mobile.avif',
      alt: 'Thatched-roof villa with glass doors open onto a lamplit room and a lit pool at night',
      caption: 'Lamplight under the thatch',
    },
    {
      image: '/images/stock/hero-villa-1920.webp',
      imageAvif: '/images/stock/hero-villa-1920.avif',
      imageMobile: '/images/stock/hero-villa-mobile.webp',
      imageMobileAvif: '/images/stock/hero-villa-mobile.avif',
      alt: 'Single-storey villa with glass walls glowing warm at blue hour, palms and a pool in front',
      caption: 'Glass walls at blue hour',
    },
    {
      image: '/images/stock/villa-frangipani-1920.webp',
      imageAvif: '/images/stock/villa-frangipani-1920.avif',
      imageMobile: '/images/stock/villa-frangipani-mobile.webp',
      imageMobileAvif: '/images/stock/villa-frangipani-mobile.avif',
      alt: 'White pool pavilion with louvred shutters beside a green pool, daybeds and frangipani',
      caption: 'Poolside under the frangipani',
    },
    {
      image: '/images/stock/villa-palms-1920.webp',
      imageAvif: '/images/stock/villa-palms-1920.avif',
      imageMobile: '/images/stock/villa-palms-mobile.webp',
      imageMobileAvif: '/images/stock/villa-palms-mobile.avif',
      alt: 'Private plunge pool running towards a lawn of coconut palms beside a villa',
      caption: 'Private pool among palms',
    },
    {
      image: '/images/stock/villa-garden-1920.webp',
      imageAvif: '/images/stock/villa-garden-1920.avif',
      imageMobile: '/images/stock/villa-garden-mobile.webp',
      imageMobileAvif: '/images/stock/villa-garden-mobile.avif',
      alt: 'Two-storey garden villa at golden hour framed by palms along a lit path',
      caption: 'Golden hour, garden path',
    },
  ],
  primaryCta: 'Book a Site Visit',
  secondaryCta: 'Download Brochure',
  tourLink: 'Take a 360° Virtual Tour',
  trustStrip: ['Clear Titles', `Pre-launch ₹${pricing.pricePerSqft}/sq ft`, 'Only 33 Plots in Phase 1', 'Direct from Developer'],
  /* ── DRONE FILM ─────────────────────────────────────────────────────────────────────
     1. Put the file in  public/videos/  e.g.  public/videos/hero-drone.mp4
     2. Set  mp4: '/videos/hero-drone.mp4'  below (optionally webm + a lighter mp4Mobile).
     3. Rebuild. It plays full-screen, muted and looping behind the hero text, with a pause button.
     Recommended: H.264 MP4, 1080p, 15-25 s seamless loop, no audio, ≤ 6 MB (mobile ≤ 2.5 MB, 720p).
     Until it's set - and on data-saver / slow connections / reduced motion - the poster photo shows. */
  video: {
    mp4: null, // '/videos/hero-drone.mp4'
    webm: null, // '/videos/hero-drone.webm'   (optional, smaller for Chrome/Firefox)
    mp4Mobile: null, // '/videos/hero-drone-mobile.mp4'   (optional, used on phones)
    // REPRESENTATIVE stock photo (Unsplash) - replace with the real drone poster when it is shot.
    poster: '/images/stock/hero-field-1920.webp', // misty paddy & rocky peak. Blue-hour villa alternative: hero-villa-1920.*
    posterAvif: '/images/stock/hero-field-1920.avif',
    posterMobile: '/images/stock/hero-field-mobile.webp', // portrait crop for phones
    posterMobileAvif: '/images/stock/hero-field-mobile.avif',
    posterAlt: 'Misty morning over green paddy fields and coconut palms, with a rocky hill behind',
    // VideoObject schema (emitted only once mp4 is set)
    name: 'Mount Quintaa - drone flyover of Phase 1 farm plots',
    description: 'Aerial footage of the Phase 1 managed farm plots and the adjoining forest belt near Veppanapalli, Krishnagiri.',
    uploadDate: '2026-01-01', // PLACEHOLDER
  },
}

/* ──────────────────────────────────── TRUST BAR ──────────────────────────────────── */

export const trustBar = [
  known(site.legal.reraNumber) && { icon: 'landmark', label: `RERA No. ${site.legal.reraNumber}` },
  known(site.legal.dtcpNumber) && { icon: 'fileCheck', label: `DTCP ${site.legal.dtcpNumber}` },
  { icon: 'trees', label: 'Bordered by reserve forest' },
  { icon: 'route', label: '25 min from Krishnagiri' },
  { icon: 'mapPin', label: 'Veppanapalli, Krishnagiri' },
  { icon: 'fileCheck', label: 'Documents before payment' },
  { icon: 'clubhouse', label: 'Clubhouse foundation laid' },
  { icon: 'handshake', label: 'Direct from the developer' },
].filter(Boolean)

/* ─────────────────────────────────── KEY NUMBERS ─────────────────────────────────── */
/* value: number | [from, to] | null (null shows `placeholder`). Final values are rendered
   into the static HTML; the count-up only runs in the browser. */

export const stats = {
  eyebrow: 'The estate in numbers',
  heading: 'Mount Quintaa at a glance',
  intro:
    'Phase 1 is just 33 plots beside a reserve forest, each close to 10,000 sq ft and an easy drive from Hosur.',
  ctaLabel: 'See every plot on the master plan',
  items: [
    { value: masterPlan.clubhouseSqft, label: 'Sq ft clubhouse with stay' },
    { value: Math.round(plots.reduce((t, p) => t + p.size, 0) / plots.length), label: 'Sq ft, average plot' },
    { value: 12, label: 'Lifestyle amenities' },
    { value: masterPlan.phaseAcres, label: 'Acres in Phase 1' },
  ],
}

/* ──────────────────────────────── LOCATION ──────────────────────────────── */

export const location = {
  eyebrow: 'Location & connectivity',
  title: 'Farmland near Krishnagiri, a weekend drive from Bangalore',
  intro:
    'Near Veppanapalli in Krishnagiri district, these farm plots sit between Shoolagiri and the Andhra border - 25 min from Krishnagiri town, close enough to Hosur and Bangalore for a Friday-evening drive, far enough for quiet.',
  // Drive times from the site, in minutes (estimates - replace with your own timed drives). Add the nearest hospital and school names if you want them shown.
  driveTimes: [
    { icon: 'car', place: 'Hosur', time: '75 min' },
    { icon: 'building', place: 'Bangalore - Electronic City', time: '80-100 min' },
    { icon: 'plane', place: 'Bangalore Airport (KIA)', time: '165 min' },
    { icon: 'mapPin', place: 'Krishnagiri town', time: '25 min' },
    { icon: 'route', place: 'Shoolagiri town', time: '30 min' },
    { icon: 'hospital', place: 'Nearest hospital', time: '2 min' },
    { icon: 'school', place: 'Nearest school', time: '5 min' },
  ],
  ctaLabel: 'Get Directions',
  mapFacadeLabel: 'Load interactive map',
  // Catalogue ch. 05 "Key connectivity"
  keyConnectivity: [
    ['Shoolagiri town', 'On NH-44, the Bengaluru-Krishnagiri corridor'],
    ['Hosur', 'Commercial & industrial hub'],
    ['Krishnagiri', 'Shopping, healthcare, education'],
    ['Bengaluru', 'Via Sarjapur and Bagalur, or Hosur'],
    ['Hosur Railway Station', 'Rail connectivity'],
    ['Kempegowda International Airport', 'Bengaluru airport'],
  ],
  advantage: 'Nature + Connectivity + Convenience + Weekend Tourism',
}

/* ─────────────────────────────── CONSTRUCTION UPDATES ─────────────────────────────── */
/* From the catalogue (ch. 06). Add the newest stage at the end; the last one shows as "latest". */
export const progress = {
  title: 'Project development has started',
  stages: [
    { title: 'Site cleaning started', text: 'Site cleaning and preparation have begun - the first stage of on-ground development.' },
    {
      title: 'Site office being set up',
      text: 'The project office is being set up as the base for project management and on-site operations.',
    },
    {
      title: 'Clubhouse foundation laid',
      text: 'Foundation work for the clubhouse is complete - the first lifestyle amenity is under way.',
    },
  ],
}

/* ────────────────────────────────── PHASE 1 ────────────────────────────────── */

export const plotsSection = {
  eyebrow: 'Master plan & availability',
  title: 'Phase 1: 33 farm plots on 14 acres',
  intro:
    'Tap any plot on the real Phase 1 plan to see its size, location and status - or filter, sort and compare all 33 plots side by side. Reserving takes just a ₹50,000 advance.',
  tabs: { plan: 'Interactive Master Plan', prices: 'All Plots', tour: '360° Virtual Tour' },
  priceCta: 'Request Price Details',
  note: 'Layout is indicative only. Plot sizes, boundaries and facings are subject to final approval.', // catalogue p. 10
}

/* ──────────────────────────────── 360° VIRTUAL TOUR ──────────────────────────────── */
/* PLACEHOLDER - embed URL from Matterport / Kuula / Google Street View / YouTube 360.
   Leave empty to show the "Coming soon - book a site visit" fallback. */
export const virtualTour = {
  embedUrl: '',
  provider: 'Kuula', // label only
  thumbnail: '/images/stock/tour-valley-1280.webp', // REPRESENTATIVE stock photo
  thumbnailAlt: 'Aerial view of paddy fields, a river and wooded hills near Hosur at sunset',
  startLabel: 'Start Tour',
  fallbackTitle: 'Coming soon',
  fallbackText: 'The 360° tour isn’t ready yet. The best way to see the land is in person - visits run every day.',
}

/* ─────────────────────────────────── AMENITIES ─────────────────────────────────── */

export const amenities = {
  eyebrow: 'Life on the estate',
  title: 'What’s on the estate',
  intro:
    'A clubhouse you can stay over at, a pool, a pond, a turf and a play area for the kids, and a supermarket so the basics are close by. Twelve amenities, planned for the weekends you’ll spend here.',
  introShort: 'Twelve amenities, planned for the weekends you’ll spend here.', // phones
  // The photo panel beside the tiles shows each amenity's own `image` (below), cross-fading as the
  // spotlight moves. This feature photo is only the fallback for an amenity without an image.
  featureImage: '/images/stock/amenities-villa-1200.webp', // REPRESENTATIVE stock photo
  featureSrcSet: '/images/stock/amenities-villa-800.webp 800w, /images/stock/amenities-villa-1200.webp 1200w',
  featureAlt: 'Tiled-roof house with a stone garden path, palms and flower beds',
  featureLabel: 'Garden & veranda',
  // The twelve amenities from the catalogue (ch. 04), with the catalogue's own renders (artist's
  // impressions of the planned amenities, not photos). image: null shows the feature photo instead.
  imageLabel: 'Artist’s impression',
  items: [
    {
      icon: 'clubhouse',
      title: 'Clubhouse + Stay',
      short: 'Clubhouse', // label on the home phone mock-up
      why: 'A place to stay over and gather, even before you build.', // one line on the home phone: why it matters
      description:
        'A beautifully designed 5,425 sq ft clubhouse with comfortable stay facilities - perfect for weekend getaways, family gatherings and celebrations.',
      image: '/images/catalogue/amenity-clubhouse-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-clubhouse-800.webp 800w, /images/catalogue/amenity-clubhouse-1200.webp 1200w',
      alt: 'Clubhouse with glass walls and a lit pool deck at sunset, hills behind',
    },
    {
      icon: 'waves',
      title: 'Swimming Pool',
      short: 'Pool', // label on the home phone mock-up
      why: 'Cool off after a day outdoors, right beside the clubhouse.', // one line on the home phone: why it matters
      description: 'A dedicated swimming pool designed for relaxation, recreation and quality family time.',
      image: '/images/catalogue/amenity-pool-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-pool-800.webp 800w, /images/catalogue/amenity-pool-1200.webp 1200w',
      alt: 'Swimming pool with loungers beside the clubhouse at sunset',
    },
    {
      icon: 'flower',
      title: 'Fragrance Garden',
      short: 'Garden', // label on the home phone mock-up
      why: 'A calm, scented walk for slow mornings and evenings.', // one line on the home phone: why it matters
      description: 'A beautifully landscaped garden filled with fragrant plants, creating a refreshing and sensory experience.',
      image: '/images/catalogue/amenity-garden-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-garden-800.webp 800w, /images/catalogue/amenity-garden-1200.webp 1200w',
      alt: 'Flowering garden beds and a stone path with a small water feature at sunset',
    },
    {
      icon: 'droplets',
      title: 'Natural Pond',
      short: 'Pond', // label on the home phone mock-up
      why: 'Still water and kayaking for unhurried weekends.', // one line on the home phone: why it matters
      description: 'A serene water feature that adds to the project’s natural ambience and creates a peaceful environment.',
      image: '/images/catalogue/amenity-pond-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-pond-800.webp 800w, /images/catalogue/amenity-pond-1200.webp 1200w',
      alt: 'Still pond edged with grasses and rocks, reflecting the evening sky and hills',
    },
    {
      icon: 'gazebo',
      title: 'Landscaped Gazebo',
      short: 'Gazebo', // label on the home phone mock-up
      why: 'Shade to sit out on the lawns with family and friends.', // one line on the home phone: why it matters
      description: 'A relaxing outdoor space to sit back, enjoy nature and spend quality time with family and friends.',
      image: '/images/catalogue/amenity-gazebo-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-gazebo-800.webp 800w, /images/catalogue/amenity-gazebo-1200.webp 1200w',
      alt: 'Wooden gazebo on a lawn with a stone path and lanterns at sunset',
    },
    {
      icon: 'roundabout',
      title: 'Signature Roundabout',
      short: 'Roundabout', // label on the home phone mock-up
      why: 'The estate’s landmark, so every guest finds the way.', // one line on the home phone: why it matters
      description: 'A landscaped roundabout creating a distinctive internal landmark and enhancing the overall project experience.',
      image: '/images/catalogue/amenity-roundabout-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-roundabout-800.webp 800w, /images/catalogue/amenity-roundabout-1200.webp 1200w',
      alt: 'Landscaped roundabout with a large tree on a paved circle at sunset',
    },
    {
      icon: 'turf',
      title: 'Premium Turf',
      short: 'Turf', // label on the home phone mock-up
      why: 'Room for cricket, football and outdoor play.', // one line on the home phone: why it matters
      description: 'A dedicated turf for sports, recreation and outdoor activities.',
      image: '/images/catalogue/amenity-turf-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-turf-800.webp 800w, /images/catalogue/amenity-turf-1200.webp 1200w',
      alt: 'Netted football turf with floodlights at dusk',
    },
    {
      icon: 'kids',
      title: 'Kids’ Play Area',
      short: 'Kids’ Play', // label on the home phone mock-up
      why: 'A safe, dedicated space for children to play outdoors.', // one line on the home phone: why it matters
      description: 'A dedicated children’s play zone designed to give kids a safe and enjoyable outdoor experience.',
      image: '/images/catalogue/amenity-kids-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-kids-800.webp 800w, /images/catalogue/amenity-kids-1200.webp 1200w',
      alt: 'Wooden play structure with a slide on a lawn among trees',
    },
    {
      icon: 'cart',
      title: 'Supermarket',
      short: 'Market', // label on the home phone mock-up
      why: 'Everyday essentials close by, with no drive for the basics.', // one line on the home phone: why it matters
      description: 'Everyday essentials conveniently available within the community, adding comfort to your weekend lifestyle.',
      image: '/images/catalogue/amenity-market-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-market-800.webp 800w, /images/catalogue/amenity-market-1200.webp 1200w',
      alt: 'Single-storey supermarket with glass front and parking, garden in front',
    },
    {
      icon: 'tank',
      title: 'Dedicated Water Tank',
      short: 'Water Tank', // label on the home phone mock-up
      why: 'Planned water supply for every plot on the estate.', // one line on the home phone: why it matters
      description: 'Planned water infrastructure to support the project’s utility requirements.',
      image: '/images/catalogue/amenity-tank-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-tank-800.webp 800w, /images/catalogue/amenity-tank-1200.webp 1200w',
      alt: 'Elevated dark-green water tank on a concrete frame among trees',
    },
    {
      icon: 'route',
      title: 'Internal Road Connectivity',
      short: 'Roads', // label on the home phone mock-up
      why: 'Well-planned internal roads that reach every plot.', // one line on the home phone: why it matters
      description: 'Well-planned internal roads providing smooth access throughout the community.',
      image: '/images/catalogue/amenity-roads-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-roads-800.webp 800w, /images/catalogue/amenity-roads-1200.webp 1200w',
      alt: 'Wide internal road lined with young trees and plots, hills on the horizon',
    },
    {
      icon: 'landmark',
      title: 'Grand Entrance Arch',
      short: 'Entrance', // label on the home phone mock-up
      why: 'A clear, welcoming way into the estate.', // one line on the home phone: why it matters
      description: 'A distinctive entrance arch creating a premium first impression and a clear identity for Mount Quintaa.',
      image: '/images/catalogue/amenity-arch-800.webp', // ARTIST'S IMPRESSION - catalogue render
      srcSet: '/images/catalogue/amenity-arch-800.webp 800w, /images/catalogue/amenity-arch-1200.webp 1200w',
      alt: 'Stone entrance with the Mount Quintaa name and open gates onto a paved drive at sunset',
    },
  ],
}

/* Catalogue pp. 19-20 "The stay experience" - clubhouse cottages and interiors (renders). */
export const stay = {
  eyebrow: 'The stay experience - Clubhouse + stay',
  lead: 'Weekend cottages,',
  tail: 'made for slow living.',
  text: 'A beautifully designed clubhouse with comfortable stay facilities - perfect for weekend getaways, family gatherings and celebrations.',
  cottages: [
    {
      src: '/images/catalogue/stay-cottage-1600.webp',
      srcSet: '/images/catalogue/stay-cottage-960.webp 960w, /images/catalogue/stay-cottage-1600.webp 1600w',
      alt: 'Thatched-roof cottage with a wooden deck and loungers beside an infinity pool at sunset',
    },
    {
      src: '/images/catalogue/stay-cottage-pool-1400.webp',
      srcSet: '/images/catalogue/stay-cottage-pool-960.webp 960w, /images/catalogue/stay-cottage-pool-1400.webp 1400w',
      alt: 'The cottage veranda and pool from the garden steps, palms and hills behind',
    },
  ],
  interiorsEyebrow: 'The stay experience - Interiors',
  interiorsLead: 'Comfort,',
  interiorsTail: 'inside and out.',
  interiors: [
    {
      src: '/images/catalogue/stay-bedroom-1600.webp',
      srcSet: '/images/catalogue/stay-bedroom-960.webp 960w, /images/catalogue/stay-bedroom-1600.webp 1600w',
      alt: 'Cottage bedroom with a low wooden bed, woven lamps and glass doors open to a sunset view',
    },
    {
      src: '/images/catalogue/stay-living-1600.webp',
      srcSet: '/images/catalogue/stay-living-960.webp 960w, /images/catalogue/stay-living-1600.webp 1600w',
      alt: 'Open living room with sofas, a dining table and a thatched veranda looking out to the hills',
    },
  ],
  label: 'Artist’s impression',
  note: 'Images are representative and for illustration purposes only.',
}

/* ────────────────────────────────── WHY MOUNT QUINTAA ────────────────────────────────── */
/* Keep claims honest and verifiable - no ROI promises, no "best in India". */

export const whyUs = {
  eyebrow: 'What sets us apart',
  title: 'Why Mount Quintaa',
  intro: 'Six things about this land and how it’s run. You can check every one of them yourself when you visit.',
  introShort: 'Six things you can check for yourself when you visit.', // phones
  items: [
    {
      icon: 'trees',
      title: 'Forest-side Living',
      tag: 'Nature', // short topic label on the card
      description: 'The northern plots back onto a protected forest belt - a green boundary that no one can build on.',
      image: '/images/stock/amenity-trails-1200.webp', // REPRESENTATIVE stock photo
      srcSet: '/images/stock/amenity-trails-800.webp 800w, /images/stock/amenity-trails-1200.webp 1200w',
      alt: 'Sunlit dirt trail winding through dry deciduous woodland',
      feature: true,
    },
    {
      icon: 'users',
      title: 'A Like-minded Community',
      tag: 'Community', // short topic label on the card
      description: 'Only 33 plots in Phase 1, each about a quarter-acre - neighbours, not a crowd.',
      image: '/images/stock/gallery-house-trees.webp', // REPRESENTATIVE stock photo
      alt: 'Tiled-roof farmhouse with a veranda among coconut palms',
    },
    {
      icon: 'leaf',
      title: 'Protected Green Spaces',
      tag: 'Open space', // short topic label on the card
      description: 'Open areas are fixed in the approved plan, not left for later sale.',
      image: '/images/stock/gallery-valley.webp', // REPRESENTATIVE stock photo
      alt: 'Patchwork of farm plots and coconut groves below a wooded hill',
    },
    {
      icon: 'wallet',
      title: 'Optional Rental Income',
      tag: 'Rental income', // short topic label on the card
      description: 'A farm plot with rental income, if you want it: MQ Hospitality lists, hosts and cleans; you keep your dates.',
      image: '/images/stock/why-villa-pool-1200.webp', // REPRESENTATIVE stock photo
      srcSet: '/images/stock/why-villa-pool-800.webp 800w, /images/stock/why-villa-pool-1200.webp 1200w',
      alt: 'Pool beside low tiled-roof cottages with green hills behind',
      feature: true,
    },
    {
      icon: 'handshake',
      title: 'Deal Directly with Developers',
      tag: 'Direct deal', // short topic label on the card
      description: 'No brokers in the chain - one price sheet, one set of documents.',
      image: '/images/stock/hero-field-1920.webp', // REPRESENTATIVE stock photo
      srcSet: '/images/stock/hero-field-800.webp 800w, /images/stock/hero-field-1920.webp 1920w',
      alt: 'Green paddy field with coconut palms and misty hills in morning light',
    },
    {
      icon: 'calendar',
      title: 'Visit Anytime',
      tag: 'Site visits', // short topic label on the card
      description: 'Walk your plot any day of the week; we’ll arrange the gate.',
      image: '/images/stock/amenity-water-1200.webp', // REPRESENTATIVE stock photo
      srcSet: '/images/stock/amenity-water-800.webp 800w, /images/stock/amenity-water-1200.webp 1200w',
      alt: 'Still reservoir below a rocky, scrub-covered hill under a clear sky',
    },
  ],
}

/* ─────────────────────────────────── OWNER STORIES ─────────────────────────────────── */
/* Real, consented owners only - the section stays hidden while `items` is empty, and the
   "Walk the estate" section (siteWalk, below) shows in its place. Entry format:
     { type: 'text' | 'video', name: 'Full name', city: 'Bengaluru', quote: '…', photo: null,
       thumbnail: '/images/…', videoUrl: null, captions: null, uploadDate: 'YYYY-MM-DD', sample: false } */

/* Home-page REVIEWS carousel ("Real stories - from our visitors").
   ⚠ SAMPLE CONTENT: these cards only show the layout - while any card has `sample: true`, a small
   "sample reviews" note shows under the heading. Replace them with real reviews (with the reviewer's
   permission) and set `sample: false`, or empty `items` to hide the section.
   Each card shows: `quote`, `name`, a one-line `bio` (falls back to `context`) and `photo`
   (e.g. '/images/reviews/name.webp', square; without one, the reviewer's initial is shown). Deliberately separate from `testimonials` below, so sample text is
   never emitted as Review schema for search engines. */
export const reviews = {
  main: 'What visitors tell us',
  intro: 'A few words from people who’ve spent a day on the land.',
  /* Real visitors' reviews (Nov 2026), shown with their agreement. Card: rating, title, quote, then the name and
     context ("Visitor from … · …"). Avatars are illustrations - use a real photo only with the person's consent. */
  items: [
    {
      name: 'Raghav Sharma',
      photo: '/images/reviews/avatar-01.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Hosur · Retired Couple',
      title: 'Peaceful, green and easy to reach',
      quote: 'We wanted somewhere calm without a long drive. The forest on one side and open land all around made this exactly what we were looking for.',
      rating: 5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Arjun Mehta',
      photo: '/images/reviews/avatar-02.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Bengaluru · Weekend Villa Plan',
      title: 'Clear about what is planned',
      quote: 'They showed us the master plan point by point — clubhouse, pond, turf, internal roads — and were honest about what comes when.',
      rating: 5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Priya Narayanan',
      photo: '/images/reviews/avatar-03.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Krishnagiri · Local Family',
      title: 'Close to town, far from the noise',
      quote: 'Krishnagiri is a short drive away, yet on the plot you only hear birds. Our parents loved the walk to the forest edge.',
      rating: 4.5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Divya Raman',
      photo: '/images/reviews/avatar-04.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Chennai · Investment Buyer',
      title: 'A refreshing investment concept',
      quote: 'I was looking for something beyond a conventional plot investment. The natural setting and the vision for the community made this worth exploring.',
      rating: 4,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Karthik Suresh',
      photo: '/images/reviews/avatar-05.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Bengaluru · IT Professional',
      title: 'A welcome escape from city life',
      quote: 'The drive itself was enjoyable, and the atmosphere felt completely different from the city. It is the kind of place where you can slow down and breathe.',
      rating: 5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Meera Krishnan',
      photo: '/images/reviews/avatar-06.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Salem · Family Buyer',
      title: 'Space for the whole family',
      quote: 'We loved the open surroundings and the thought of having a place where our family could spend time together outdoors, away from screens and busy schedules.',
      rating: 4.5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Vivek Anand',
      photo: '/images/reviews/avatar-07.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Coimbatore · Entrepreneur',
      title: 'A thoughtfully planned community',
      quote: 'What caught my attention was the overall layout and the balance between open spaces and planned amenities. It feels like a project with a clear vision.',
      rating: 4,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Ananya Rao',
      photo: '/images/reviews/avatar-08.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Bengaluru · Nature Enthusiast',
      title: 'The surroundings made all the difference',
      quote: 'The greenery, fresh air and quiet surroundings were the first things I noticed. It is rare to find a place that feels this connected to nature and still accessible.',
      rating: 5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Sanjay & Lakshmi',
      photo: '/images/reviews/avatar-09.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitors from Mysuru · Retirement Planning',
      title: 'A place we can look forward to',
      quote: 'We have always dreamed of owning a peaceful place outside the city. Visiting the property helped us imagine spending our mornings surrounded by nature.',
      rating: 4.5,
      sample: false, // a real visitor, shown with their agreement
    },
    {
      name: 'Rahul Verma',
      photo: '/images/reviews/avatar-10.svg', // illustrated avatar (DiceBear Notionists, CC0)
      context: 'Visitor from Bengaluru · First-Time Land Buyer',
      title: 'A smooth and informative visit',
      quote: 'I had plenty of questions as a first-time buyer, but the team was patient and explained everything clearly. The visit gave me a much better understanding of the project.',
      rating: 4,
      sample: false, // a real visitor, shown with their agreement
    },
  ],
}

export const testimonials = {
  eyebrow: 'Owner stories',
  title: 'What our plot owners say',
  googleReviews: { enabled: false, rating: 0, count: 0, url: '' }, // set the real rating/count/url, then enabled: true
  items: [],
}

/* ─────────────────────────────────── WALK THE ESTATE ─────────────────────────────────── */
/* A guided walk along the real master plan - each stop is one of the lettered markers (A-J) on the
   plan. Text describes what the plan shows; nothing here is a promise beyond the approved layout. */

export const siteWalk = {
  eyebrow: 'A walk through Phase 1',
  title: 'What you’ll see on a site visit',
  intro: 'The route our team walks you along, from the gate down to the lake. Every stop is a lettered point on the Phase 1 master plan.',
  introShort: 'Our site visit route, from the gate to the lake.', // phones
  stops: [
    {
      marker: 'A',
      title: 'The entrance',
      text: 'The single gated entry to the estate. Every plot is reached from here along the internal roads.',
    },
    {
      marker: 'B',
      title: 'Park 1',
      text: 'The first open green, just inside the gate beside the northern row of plots - kept as open space in the layout.',
    },
    { marker: 'C', title: 'The turf', text: 'A games turf near the entrance, shared by everyone on the estate.' },
    { marker: 'D', title: 'Park 2', text: 'A second park on the western side, between the plots and the reserve forest boundary.' },
    { marker: 'E', title: 'Cottages', text: 'The weekend cottages - the “stay” half of Clubhouse + Stay, at the centre of the estate.' },
    { marker: 'F', title: 'Club house', text: 'The 5,425 sq ft clubhouse with stay facilities. Its foundation is already laid.' },
    { marker: 'G', title: 'Swimming pool', text: 'The pool, right next to the club house.' },
    { marker: 'H', title: 'Park 3', text: 'The southern park, at the edge of the water.' },
    { marker: 'I', title: 'The bridge', text: 'A bridge across the water on the southern side of the estate.' },
    { marker: 'J', title: 'Kayaking', text: 'The kayaking point on the lake - the last stop, with the reserve forest beyond.' },
  ],
  ctaLabel: 'Book this walk',
}

/* ───────────────────────────────── SITE-VISIT CTA & FORMS ───────────────────────────────── */

export const cta = {
  eyebrow: 'Plan your visit',
  title: 'Come and stand on your plot',
  passLabel: 'Site visit pass',
  passTitle: 'Mount Quintaa - Phase 1',
  formTitle: 'Book your visit',
  steps: [
    { title: 'Pick a day', text: 'Choose a date that suits you - weekdays or weekends.' },
    { title: 'We call to confirm', text: 'Our team confirms your slot and arranges pickup if you need it.' },
    { title: 'Walk your plot', text: 'See the land and the forest belt, and leave with the price sheet.' },
  ],
  subtext: 'Spend an hour on the land, see the forest belt from your plot, and leave with the price sheet in hand.',
  image: '/images/stock/cta-golden-hills-1920.webp', // REPRESENTATIVE stock photo
  srcSet: '/images/stock/cta-golden-hills-960.webp 960w, /images/stock/cta-golden-hills-1920.webp 1920w',
  imageAlt: 'Granite boulders and a rock pool at sunset',
  note: ['Site visits daily, 9:30 AM - 6:30 PM', 'Free pickup available on request'], // [hours, pickup]
  submitLabel: 'Book My Site Visit',
}

/* ───────────────────────────────────── GALLERY ───────────────────────────────────── */
/* REPRESENTATIVE photos of the region (Unsplash / Pexels - free licences) until the drone shoot /
   site photography is ready. Originals were backed up before the swap.
   Replace each `image` with a real photo of the estate and update `alt` + `caption`. */
export const gallery = [
  {
    image: '/images/stock/gallery-valley.webp',
    alt: 'Patchwork of farm plots and coconut groves below a wooded hill',
    caption: 'Farmland & hills',
  },
  {
    image: '/images/stock/gallery-misty-forest.webp',
    alt: 'Granite peaks in morning fog',
    caption: 'Morning fog',
  },
  {
    image: '/images/stock/gallery-forest-walk.webp',
    alt: 'Stone path leading into a dry green forest',
    caption: 'Forest paths',
  },
  {
    image: '/images/stock/gallery-seedlings.webp',
    alt: 'Young saplings in grow-bags at a plant nursery',
    caption: 'Saplings',
  },
  {
    image: '/images/stock/gallery-harvest.webp',
    alt: 'Ripening mangoes hanging on the tree',
    caption: 'Mango season',
  },
  {
    image: '/images/stock/gallery-house-trees.webp',
    alt: 'Tiled-roof farmhouse among coconut palms',
    caption: 'Farmhouses',
  },
  { image: '/images/stock/gallery-garden-soil.webp', alt: 'Cupped hands holding red soil', caption: 'Red earth' },
  { image: '/images/stock/gallery-wildflowers.webp', alt: 'Flame-of-the-forest tree in full orange bloom', caption: 'Flame of the forest' },
]

/* ─────────────────────────────────── GALLERY PAGE ─────────────────────────────────── */
/* /gallery            → album cards, every photo (tap → that photo inside its album) and every film.
   /gallery/<slug>     → one page per album: all its photos (full-screen viewer) and its films.
   ALBUMS: add one by adding an entry below (slug = URL); photos/films join an album through `album`.
   PHOTOS: src = full image (opens in the viewer), thumb = grid image, w/h = thumb size (stops layout shift).
     Current photos are ILLUSTRATIVE (villa designs) or REPRESENTATIVE (the region) - swap in real
     Phase 1 photos as they are shot and update alt + caption.
   FILMS: mp4 ('/videos/….mp4' - put the file in public/videos/) OR youtube (the video ID only).
     `sample: true` = placeholder film made from the photos above (shows a "Sample film" tag) - replace
     with real footage and remove the flag. A film with no mp4 / youtube shows "Coming soon". */
export const galleryPage = {
  eyebrow: 'Photos & films',
  title: 'Photos and films of the estate',
  intro:
    'Villa designs you could build, the countryside around Veppanapalli, and everyday life on a managed farm plot. Open an album to see all of its photos and films.',
  albumsTitle: 'Albums',
  photosTitle: 'Every photograph',
  note: 'Artist’s impressions are the catalogue’s renders of the planned estate. Villa images are illustrative designs; landscape and lifestyle photos are representative of the region until the Phase 1 shoot is ready.',
  albums: [
    {
      slug: 'artists-impressions',
      title: 'Artist’s impressions',
      description:
        'How Phase 1 is planned to look - the estate from above, the twelve amenities and the clubhouse stay, as rendered for the catalogue.',
      cover: '/images/catalogue/aerial-lake-1600.webp',
      coverThumb: '/images/catalogue/aerial-lake-960.webp',
      coverMobile: '/images/catalogue/stay-cottage-960.webp',
      coverAlt: 'Aerial view of the planned estate at sunset - plots, roads, a lake and granite hills',
    },
    {
      slug: 'villa-designs',
      title: 'Villa designs',
      description: 'The kind of weekend home you could build on a quarter-acre plot - pools, verandas and gardens.',
      cover: '/images/stock/villa-thatch-1920.webp',
      coverThumb: '/images/stock/villa-thatch-800.webp',
      coverMobile: '/images/stock/villa-thatch-mobile.webp',
      coverAlt: 'Thatched-roof villa with a lit pool at night',
    },
    {
      slug: 'the-land',
      title: 'The land',
      description: 'Paddy, granite hills, forest edges and the roads that lead to Mount Quintaa.',
      cover: '/images/stock/tour-valley-1280.webp',
      coverThumb: '/images/stock/tour-valley-1280.webp',
      coverMobile: '/images/stock/hero-aerial-mobile.webp',
      coverAlt: 'Paddy fields, a river and wooded hills at dusk',
    },
    {
      slug: 'estate-life',
      title: 'Estate life',
      description: 'Lawns, swings, saplings and well-kept gardens - what a managed farm plot feels like day to day.',
      cover: '/images/stock/amenity-green-1200.webp',
      coverThumb: '/images/stock/amenity-green-800.webp',
      coverMobile: '/images/stock/amenity-green-800.webp',
      coverAlt: 'Wide lawn in front of a tiled-roof bungalow among coconut palms',
    },
  ],
  photos: [
    // Catalogue renders (artist's impressions) - the order follows the catalogue
    {
      album: 'artists-impressions',
      src: '/images/catalogue/aerial-sunrise-1600.webp',
      thumb: '/images/catalogue/aerial-sunrise-960.webp',
      w: 960,
      h: 452,
      caption: 'Phase 1 at sunrise',
      alt: 'Aerial view at sunrise of plots, a tree-lined road and hills on the horizon',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/aerial-lake-1600.webp',
      thumb: '/images/catalogue/aerial-lake-960.webp',
      w: 960,
      h: 541,
      caption: '14 acres from above',
      alt: 'Aerial view of the planned estate at sunset - plots, internal roads, a lake and granite hills behind',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/entrance-gate-1200.webp',
      thumb: '/images/catalogue/entrance-gate-800.webp',
      w: 800,
      h: 376,
      caption: 'Grand entry arch',
      alt: 'Stone entrance with the Mount Quintaa name and open gates onto a paved drive at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/gazebo-pond-900.webp',
      thumb: '/images/catalogue/gazebo-pond-600.webp',
      w: 600,
      h: 600,
      caption: 'Gazebo by the pond',
      alt: 'Wooden gazebo at the edge of the pond with lanterns along a stone path',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/family-lake-1600.webp',
      thumb: '/images/catalogue/family-lake-960.webp',
      w: 960,
      h: 499,
      caption: 'Evenings by the lake',
      alt: 'A family sitting on the grass by the lake at sunset, with a gazebo and hills beyond',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-clubhouse-1200.webp',
      thumb: '/images/catalogue/amenity-clubhouse-800.webp',
      w: 800,
      h: 476,
      caption: 'Clubhouse + stay',
      alt: 'Clubhouse with glass walls and a lit pool deck at sunset, hills behind',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-pool-1200.webp',
      thumb: '/images/catalogue/amenity-pool-800.webp',
      w: 800,
      h: 476,
      caption: 'Swimming pool',
      alt: 'Swimming pool with loungers beside the clubhouse at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-garden-1200.webp',
      thumb: '/images/catalogue/amenity-garden-800.webp',
      w: 800,
      h: 476,
      caption: 'Fragrance garden',
      alt: 'Flowering garden beds and a stone path with a small water feature at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-pond-1200.webp',
      thumb: '/images/catalogue/amenity-pond-800.webp',
      w: 800,
      h: 476,
      caption: 'Natural pond',
      alt: 'Still pond edged with grasses and rocks, reflecting the evening sky and hills',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-gazebo-1200.webp',
      thumb: '/images/catalogue/amenity-gazebo-800.webp',
      w: 800,
      h: 476,
      caption: 'Landscaped gazebo',
      alt: 'Wooden gazebo on a lawn with a stone path and lanterns at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-roundabout-1200.webp',
      thumb: '/images/catalogue/amenity-roundabout-800.webp',
      w: 800,
      h: 476,
      caption: 'Signature roundabout',
      alt: 'Landscaped roundabout with a large tree on a paved circle at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-turf-1200.webp',
      thumb: '/images/catalogue/amenity-turf-800.webp',
      w: 800,
      h: 476,
      caption: 'Premium turf',
      alt: 'Netted football turf with floodlights at dusk',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-kids-1200.webp',
      thumb: '/images/catalogue/amenity-kids-800.webp',
      w: 800,
      h: 476,
      caption: 'Kids’ play area',
      alt: 'Wooden play structure with a slide on a lawn among trees',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-market-1200.webp',
      thumb: '/images/catalogue/amenity-market-800.webp',
      w: 800,
      h: 476,
      caption: 'Supermarket',
      alt: 'Single-storey supermarket with glass front and parking, garden in front',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-tank-1200.webp',
      thumb: '/images/catalogue/amenity-tank-800.webp',
      w: 800,
      h: 476,
      caption: 'Dedicated water tank',
      alt: 'Elevated dark-green water tank on a concrete frame among trees',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-roads-1200.webp',
      thumb: '/images/catalogue/amenity-roads-800.webp',
      w: 800,
      h: 476,
      caption: 'Internal roads',
      alt: 'Wide internal road lined with young trees and plots, hills on the horizon',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/amenity-arch-1200.webp',
      thumb: '/images/catalogue/amenity-arch-800.webp',
      w: 800,
      h: 376,
      caption: 'Grand entrance arch',
      alt: 'Stone entrance with the Mount Quintaa name and gates onto a paved drive at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/stay-cottage-1600.webp',
      thumb: '/images/catalogue/stay-cottage-960.webp',
      w: 960,
      h: 564,
      caption: 'Weekend cottage',
      alt: 'Thatched-roof cottage with a wooden deck and loungers beside an infinity pool at sunset',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/stay-cottage-pool-1400.webp',
      thumb: '/images/catalogue/stay-cottage-pool-960.webp',
      w: 960,
      h: 565,
      caption: 'Cottage & pool',
      alt: 'The cottage veranda and pool from the garden steps, palms and hills behind',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/stay-bedroom-1600.webp',
      thumb: '/images/catalogue/stay-bedroom-960.webp',
      w: 960,
      h: 564,
      caption: 'Cottage bedroom',
      alt: 'Cottage bedroom with a low wooden bed, woven lamps and glass doors open to a sunset view',
    },
    {
      album: 'artists-impressions',
      src: '/images/catalogue/stay-living-1600.webp',
      thumb: '/images/catalogue/stay-living-960.webp',
      w: 960,
      h: 564,
      caption: 'Living room',
      alt: 'Open living room with sofas, a dining table and a thatched veranda looking out to the hills',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/villa-thatch-1920.webp',
      thumb: '/images/stock/villa-thatch-mobile.webp',
      w: 720,
      h: 1080,
      caption: 'Lamplight under the thatch',
      alt: 'Thatched-roof villa with glass doors open onto a lamplit room and a lit pool at night',
    },
    {
      album: 'the-land',
      src: '/images/stock/gallery-valley.webp',
      thumb: '/images/stock/gallery-valley.webp',
      w: 1200,
      h: 900,
      caption: 'Farmland & hills',
      alt: 'Patchwork of farm plots and coconut groves below a wooded hill',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/hero-villa-1920.webp',
      thumb: '/images/stock/hero-villa-800.webp',
      w: 800,
      h: 450,
      caption: 'Glass walls at blue hour',
      alt: 'Single-storey villa with glass walls glowing warm at blue hour, palms and a pool in front',
    },
    {
      album: 'estate-life',
      src: '/images/stock/amenity-green-1200.webp',
      thumb: '/images/stock/amenity-green-800.webp',
      w: 800,
      h: 600,
      caption: 'A lawn among the palms',
      alt: 'Wide lawn in front of a tiled-roof bungalow among coconut palms',
    },
    {
      album: 'the-land',
      src: '/images/stock/hero-field-1920.webp',
      thumb: '/images/stock/hero-field-800.webp',
      w: 800,
      h: 450,
      caption: 'Misty paddy at dawn',
      alt: 'Misty morning over green paddy fields and coconut palms, with a rocky hill behind',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/villa-frangipani-1920.webp',
      thumb: '/images/stock/villa-frangipani-800.webp',
      w: 800,
      h: 450,
      caption: 'Poolside under the frangipani',
      alt: 'White pool pavilion with louvred shutters beside a green pool, daybeds and frangipani',
    },
    {
      album: 'the-land',
      src: '/images/stock/cta-golden-hills-1920.webp',
      thumb: '/images/stock/cta-golden-hills-960.webp',
      w: 960,
      h: 1100,
      caption: 'Granite & rock pools',
      alt: 'Granite boulders and a rock pool at sunset',
    },
    {
      album: 'the-land',
      src: '/images/stock/gallery-misty-forest.webp',
      thumb: '/images/stock/gallery-misty-forest.webp',
      w: 900,
      h: 675,
      caption: 'Morning fog',
      alt: 'Granite peaks in morning fog',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/villa-palms-1920.webp',
      thumb: '/images/stock/villa-palms-800.webp',
      w: 800,
      h: 450,
      caption: 'Private pool among palms',
      alt: 'Private plunge pool running towards a lawn of coconut palms beside a villa',
    },
    {
      album: 'estate-life',
      src: '/images/stock/amenity-kids-1200.webp',
      thumb: '/images/stock/amenity-kids-800.webp',
      w: 800,
      h: 600,
      caption: 'Swings at sunset',
      alt: 'Children on a rope swing under a tree at sunset',
    },
    {
      album: 'the-land',
      src: '/images/stock/tour-valley-1280.webp',
      thumb: '/images/stock/tour-valley-1280.webp',
      w: 1280,
      h: 720,
      caption: 'River valley at dusk',
      alt: 'Paddy fields, a river and a low bridge below wooded hills at dusk',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/villa-garden-1920.webp',
      thumb: '/images/stock/villa-garden-mobile.webp',
      w: 720,
      h: 1080,
      caption: 'Golden hour, garden path',
      alt: 'Two-storey garden villa at golden hour framed by palms along a lit path',
    },
    {
      album: 'the-land',
      src: '/images/stock/gallery-forest-walk.webp',
      thumb: '/images/stock/gallery-forest-walk.webp',
      w: 900,
      h: 675,
      caption: 'Forest paths',
      alt: 'Stone path leading into a dry green forest',
    },
    {
      album: 'estate-life',
      src: '/images/stock/amenity-clubhouse-1200.webp',
      thumb: '/images/stock/amenity-clubhouse-800.webp',
      w: 800,
      h: 600,
      caption: 'An open-air pavilion',
      alt: 'Open tiled-roof pavilion with wooden tables on a lawn',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/why-villa-pool-1200.webp',
      thumb: '/images/stock/why-villa-pool-800.webp',
      w: 800,
      h: 600,
      caption: 'Cottages by the pool',
      alt: 'Pool beside low tiled-roof cottages with green hills behind',
    },
    {
      album: 'the-land',
      src: '/images/stock/amenity-water-1200.webp',
      thumb: '/images/stock/amenity-water-800.webp',
      w: 800,
      h: 600,
      caption: 'Still water, granite hill',
      alt: 'Calm lake with a granite boulder hill on the far shore',
    },
    {
      album: 'the-land',
      src: '/images/stock/gallery-wildflowers.webp',
      thumb: '/images/stock/gallery-wildflowers.webp',
      w: 900,
      h: 675,
      caption: 'Flame of the forest',
      alt: 'Flame-of-the-forest tree in full orange bloom',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/amenities-villa-1200.webp',
      thumb: '/images/stock/amenities-villa-800.webp',
      w: 800,
      h: 600,
      caption: 'Garden & veranda',
      alt: 'Tiled-roof house with a stone garden path, palms and flower beds',
    },
    {
      album: 'estate-life',
      src: '/images/stock/gallery-house-trees.webp',
      thumb: '/images/stock/gallery-house-trees.webp',
      w: 900,
      h: 675,
      caption: 'A farmhouse in the grove',
      alt: 'Tiled-roof farmhouse with a veranda among coconut palms',
    },
    {
      album: 'the-land',
      src: '/images/stock/amenity-gate-1200.webp',
      thumb: '/images/stock/amenity-gate-800.webp',
      w: 800,
      h: 600,
      caption: 'The road in',
      alt: 'Approach road through sugarcane fields in golden evening light',
    },
    {
      album: 'the-land',
      src: '/images/stock/why-forest-1200.webp',
      thumb: '/images/stock/why-forest-800.webp',
      w: 800,
      h: 600,
      caption: 'The forest edge',
      alt: 'Belt of deciduous trees at the edge of a grassy clearing',
    },
    {
      album: 'villa-designs',
      src: '/images/stock/testimonial-villa-800.webp',
      thumb: '/images/stock/testimonial-villa-800.webp',
      w: 800,
      h: 450,
      caption: 'White modern villa',
      alt: 'White two-storey modern villa with glass balconies above a blue pool',
    },
    {
      album: 'estate-life',
      src: '/images/stock/gallery-seedlings.webp',
      thumb: '/images/stock/gallery-seedlings.webp',
      w: 900,
      h: 675,
      caption: 'Saplings ready to plant',
      alt: 'Young saplings in grow-bags at a plant nursery',
    },
    {
      album: 'the-land',
      src: '/images/stock/amenity-roads-1200.webp',
      thumb: '/images/stock/amenity-roads-800.webp',
      w: 800,
      h: 600,
      caption: 'Avenue of shade trees',
      alt: 'Quiet tar road under an avenue of old shade trees',
    },
    {
      album: 'the-land',
      src: '/images/stock/gallery-harvest.webp',
      thumb: '/images/stock/gallery-harvest.webp',
      w: 900,
      h: 675,
      caption: 'Mango season',
      alt: 'Ripening mangoes hanging on the tree',
    },
    {
      album: 'estate-life',
      src: '/images/stock/amenity-maintenance-1200.webp',
      thumb: '/images/stock/amenity-maintenance-800.webp',
      w: 800,
      h: 600,
      caption: 'Gardens kept watered',
      alt: 'Gardener watering flower beds with a hose on a green lawn',
    },
    {
      album: 'the-land',
      src: '/images/stock/amenity-trails-1200.webp',
      thumb: '/images/stock/amenity-trails-800.webp',
      w: 800,
      h: 600,
      caption: 'Scrub-forest trail',
      alt: 'Dirt footpath winding through dry scrub woodland',
    },
    {
      album: 'the-land',
      src: '/images/stock/gallery-garden-soil.webp',
      thumb: '/images/stock/gallery-garden-soil.webp',
      w: 900,
      h: 675,
      caption: 'Red earth',
      alt: 'Cupped hands holding red soil',
    },
  ],
  films: {
    title: 'Films',
    intro: 'Short films of the villas, the land and life on the estate. Drone and on-site footage of Phase 1 replaces these as it is shot.',
    sampleLabel: 'Sample film',
    comingSoon: 'Coming soon',
    items: [
      {
        album: 'villa-designs',
        title: 'Villa designs, a slow tour',
        description: 'Five villa designs, from a thatched pool house to a two-storey garden villa.',
        mp4: '/videos/sample-villa-designs.mp4',
        youtube: null,
        poster: '/videos/sample-villa-designs-poster.webp',
        posterAlt: 'Thatched-roof villa with a lit pool at night',
        sample: true,
      },
      {
        album: 'the-land',
        title: 'The countryside at dusk',
        description: 'Paddy, river valleys and granite hills around Veppanapalli.',
        mp4: '/videos/sample-countryside.mp4',
        youtube: null,
        poster: '/videos/sample-countryside-poster.webp',
        posterAlt: 'Paddy fields and wooded hills at dusk',
        sample: true,
      },
      {
        album: 'the-land',
        title: 'The road in',
        description: 'Sugarcane fields, shade-tree avenues and the forest edge on the approach.',
        mp4: '/videos/sample-road-in.mp4',
        youtube: null,
        poster: '/videos/sample-road-in-poster.webp',
        posterAlt: 'Approach road through sugarcane fields in golden evening light',
        sample: true,
      },
      {
        album: 'the-land',
        title: 'Phase 1 from the air',
        description: hero.video.description,
        mp4: hero.video.mp4, // the hero drone film, once set
        youtube: null,
        poster: '/images/stock/gallery-valley.webp', // REPRESENTATIVE until the drone poster exists
        posterAlt: 'Patchwork of farm plots and coconut groves below a wooded hill',
      },
      {
        album: 'estate-life',
        title: 'A day on the estate',
        description: 'Lawns, swings, a garden pavilion and saplings ready to plant.',
        mp4: '/videos/sample-estate-life.mp4',
        youtube: null,
        poster: '/videos/sample-estate-life-poster.webp',
        posterAlt: 'Wide lawn in front of a tiled-roof bungalow among coconut palms',
        sample: true,
      },
    ],
  },
}

/** URL of a gallery album's own page. */
export const albumPath = (album) => `/gallery/${album.slug}`

// One prerendered page per album (SEO title/description + breadcrumb + sitemap).
for (const al of galleryPage.albums) {
  pages[albumPath(al)] = {
    title: `${al.title} - Photos & Films | Mount Quintaa`,
    description: fitMeta([`${al.description} Photos and films from Mount Quintaa.`, al.description], 155),
    crumb: al.title,
    parent: { label: 'Gallery', path: '/gallery' },
    priority: '0.5',
  }
}

export const formOptions = {
  budget: ['Under ₹40 Lakh', '₹40-50 Lakh', '₹50-60 Lakh', '₹60-75 Lakh', '₹75 Lakh+'],
  visitors: ['1', '2', '3', '4', '5', '6+'],
  interestedIn: ['Weekend Villa', 'Investment', 'Rental Income', 'Just Exploring'],
}

export const consentText =
  'You agree to be contacted about your enquiry.'

/* ──────────────────────────────────────── FAQ ──────────────────────────────────────── */
/* Rendered as an accordion (all answers are in the static HTML) and as FAQPage schema.
   PLACEHOLDER - have sales/legal confirm every answer before launch. */

export const faqs = {
  eyebrow: 'Before you visit',
  title: 'Questions people usually ask',
  items: [
    {
      q: 'How long is the drive from Hosur and Bangalore?',
      a: 'About 75 min from Hosur, 80-100 min from Electronic City and 165 min from the airport. Krishnagiri is 25 min away and Shoolagiri 30 min; the nearest hospital is 2 min.',
    },
    {
      q: 'What is the plot size?',
      a: 'Each Phase 1 plot is about 10,000 sq ft (8,321-11,157 sq ft): north-facing, east-facing or premium. Every plot’s exact area is on the master plan.',
    },
    {
      q: 'What is the price and what other charges apply?',
      a: `₹${pricing.pricePerSqft} per sq ft at the pre-launch rate. Stamp duty and registration follow Tamil Nadu rules; the corpus fund is due at handover. All itemised on the price sheet.`,
    },
    {
      q: 'How do I book a plot?',
      a: 'Pay a ₹50,000 advance; your lawyer gets the documents within 15 days, with nothing to pay meanwhile. Registration follows on day 75.',
    },
    {
      q: 'Is the project approved and are the titles clear?',
      a: `${known(site.legal.reraNumber) ? `Phase 1 is registered under RERA No. ${site.legal.reraNumber}. ` : ''}Once the ₹50,000 advance blocks your plot, the title deeds, encumbrance certificate and layout approval go to your lawyer within 15 days - and nothing more is paid until your lawyer clears them.`,
    },
    {
      q: 'How does rental income through MQ Hospitality work?',
      a: 'Once your villa is ready, MQ Hospitality can list and run it, sharing the rental income under a written agreement. You block your own dates anytime.',
    },
    {
      q: 'Can Bangalore residents / NRIs buy farmland in Tamil Nadu?',
      a: 'Buyers from other states, including Karnataka, can buy here. NRIs and OCIs can buy only converted land; we confirm each plot’s classification.',
    },
  ],
  // Not shown in the home FAQ - kept for the chat assistant (lib/chatBrain.js) and the farmland pages' FAQs
  // (data/pseo/build.js), which look answers up here by question.
  extra: [
    {
      q: 'What is on the estate?',
      a: 'Twelve amenities, including a 5,425 sq ft clubhouse with stays, a pool, pond, turf and a play area. The clubhouse foundation is already laid.',
    },
  ],
}

/* ─────────────────────────────────────── ABOUT PAGE ─────────────────────────────────────── */
/* Copy & images for /about. Facts (plots, distances, amenities, schedule…) come from the blocks
   above - only wording and representative photos live here. */
export const aboutPage = {
  eyebrow: 'About Mount Quintaa',
  h1: 'Own the land. Enjoy the lifestyle. Build memories.',
  // a real drone photo of the land (WebP at 960 / 1600 / 2400 wide)
  heroImage: '/images/about/land-aerial-1600.webp',
  heroSrcSet: '/images/about/land-aerial-960.webp 960w, /images/about/land-aerial-1600.webp 1600w, /images/about/land-aerial-2400.webp 2400w',
  heroAlt: 'Aerial view of the land - new internal roads among mango trees, with forested hills behind',
  noteEyebrow: 'A note before you begin',
  noteLead: 'Some land you invest in.',
  noteTail: 'Some land you live in.',
  statement:
    'Mount Quintaa is a place for weekend getaways, family time, nature living and long-term land ownership - a destination where you can own land and enjoy it, not just invest in it.',
  statementShort: 'A place to own land and enjoy it - weekends, family time and nature.', // phones
  // About: the story told as a vision and a mission (no pictures)
  vision: 'Land you live in, not just invest in - a place where families spend their weekends among nature and build memories.',
  mission: 'To plan every plot, road and amenity with care, with clear documents and honest pricing - and to look after the estate all year round.',
  // Catalogue p. 2 aerial render - ARTIST'S IMPRESSION
  bandImage: '/images/catalogue/aerial-sunrise-1600.webp',
  bandImageMobile: '/images/catalogue/aerial-sunrise-m800.webp', // 4:5 crop for phones
  bandAlt: 'Aerial view at sunrise of plots, a tree-lined road and hills on the horizon',
  bandLabel: 'Artist’s impression',
  // Catalogue p. 5 "Project overview"
  overviewLead: 'A farm plot community',
  overviewTail: 'set across 14 acres.',
  overview: [
    'Mount Quintaa is a thoughtfully planned farm plot community set across 14 acres in Phase 1, designed for weekend getaways, family time, nature living and long-term land ownership.',
    'The project combines natural surroundings, lifestyle amenities and essential infrastructure to create a destination where you can own land and enjoy it - not just invest in it.',
  ],
  // Catalogue p. 7 "Why Mount Quintaa?"
  whyEyebrow: 'Why Mount Quintaa?',
  whyLead: 'More than a plot.',
  whyTail: 'A place to experience.',
  whyText:
    'Mount Quintaa brings together the essentials for a weekend farm lifestyle - from a clubhouse and stay facilities to recreation, greenery, water features and everyday convenience.',
  whyImage: '/images/catalogue/family-lake-1600.webp',
  whySrcSet: '/images/catalogue/family-lake-960.webp 960w, /images/catalogue/family-lake-1600.webp 1600w',
  whyAlt: 'A family sitting on the grass by the lake at sunset, with a gazebo and hills beyond',
  // Catalogue p. 6 "Project highlights" - 13 items, with the entrance and gazebo renders
  highlightsEyebrow: 'Project highlights',
  highlightsTitle: 'Thirteen reasons, one destination.',
  highlights: [
    '14 acres - Phase 1',
    'Clubhouse + stay',
    'Swimming pool',
    'Fragrance garden',
    'Pond',
    'Gazebo',
    'Landscaped roundabout',
    'Water tank',
    'Road connectivity',
    'Turf',
    'Mini supermarket',
    'Kids’ play area',
    'Grand entry arch',
  ],
  highlightImages: [
    {
      src: '/images/catalogue/entrance-gate-1200.webp',
      srcSet: '/images/catalogue/entrance-gate-800.webp 800w, /images/catalogue/entrance-gate-1200.webp 1200w',
      alt: 'Stone entrance with the Mount Quintaa name and open gates onto a paved drive at sunset',
      w: 1200,
      h: 564,
    },
    {
      src: '/images/catalogue/gazebo-pond-900.webp',
      srcSet: '/images/catalogue/gazebo-pond-600.webp 600w, /images/catalogue/gazebo-pond-900.webp 900w',
      alt: 'Wooden gazebo at the edge of the pond with lanterns along a stone path',
      w: 900,
      h: 900,
    },
  ],
  marquee: ['Own the land', 'Enjoy the lifestyle', 'Build memories'],
}

/* ──────────────────────────────────────── BLOG ──────────────────────────────────────── */
/* The blog's settings (posts themselves live in Supabase: blog_posts). Pages: views/BlogIndex.jsx,
   views/BlogPost.jsx. Category colours are the site's own greens, bronze and greys; `icon` is a
   lucide-react icon name (mapped in components/blog/BlogCoverPanel.jsx). */
export const blog = {
  defaultAuthor: 'Mount Quintaa Team',
  // PLACEHOLDER - confirm the categories. The database doesn't restrict them, so this list can change
  // any time; a post keeps its category's `value`, so rename labels freely but keep values stable.
  categories: [
    { value: 'buying-farmland', label: 'Buying farmland', color: '#426001', icon: 'Sprout' },
    { value: 'weekend-homes', label: 'Weekend homes & villas', color: '#5d7a28', icon: 'House' },
    { value: 'investment', label: 'Investment', color: '#4f7a5a', icon: 'TrendingUp' },
    { value: 'location-travel', label: 'Location & travel', color: '#2e2f2c', icon: 'MapPin' },
    { value: 'legal-approvals', label: 'Legal & approvals', color: '#5d5a54', icon: 'FileCheck' },
    { value: 'farm-life', label: 'Farm life', color: '#7a6a45', icon: 'Trees' },
  ],
  // the enquiry card beside every post (the consultation form - the lead's "Sent from" shows the post)
  enquiry: {
    title: 'Talk to our team',
    text: 'Questions about the plots, prices or a visit? Leave your number and we’ll call you back.',
    submitLabel: 'Request a call back',
  },
}

/** A blog category's settings by its value (null when unknown). */
export const blogCategory = (value) => blog.categories.find((c) => c.value === value) || null
