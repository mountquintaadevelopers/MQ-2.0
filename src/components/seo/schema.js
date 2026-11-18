/**
 * Schema.org JSON-LD builders. Every value comes from src/data/config.js, so structured data
 * always matches the page (and the NAP is identical everywhere).
 * Validate with https://search.google.com/test/rich-results and https://validator.schema.org
 *
 * Deliberate omissions:
 *  • Review / AggregateRating for the business itself — Google ignores "self-serving" reviews
 *    of a LocalBusiness/Organization published on its own site and may treat them as spam.
 *    The Google Reviews badge links to the real Business Profile instead.
 *  • VideoObject / geo are emitted only once real video URLs / coordinates are configured —
 *    publishing incomplete or wrong values is worse than omitting them.
 */
import { site, pages, pricing, masterPlan, plots, plotsRemaining, hero, faqs, testimonials, fullAddress } from '../../data/config.js'

const { contact } = site
const abs = (path) => (path?.startsWith('http') ? path : `${site.url}${path}`)
const ORG_ID = `${site.url}/#organization`
const BUSINESS_ID = `${site.url}/#business`

const postalAddress = {
  '@type': 'PostalAddress',
  streetAddress: contact.address.street,
  addressLocality: contact.address.locality,
  addressRegion: contact.address.region,
  postalCode: contact.address.postalCode,
  addressCountry: contact.address.country,
}

const geo =
  site.map.lat != null && site.map.lng != null ? { '@type': 'GeoCoordinates', latitude: site.map.lat, longitude: site.map.lng } : undefined

const sameAs = Object.values(site.social).filter(Boolean)

export const organizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  logo: abs(site.schemaLogo),
  email: contact.email,
  telephone: contact.phoneE164,
  address: postalAddress,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: contact.phoneE164,
      contactType: 'sales',
      areaServed: 'IN',
      availableLanguage: ['en', 'ta', 'kn', 'hi'],
    },
  ],
  sameAs,
})

export const localBusinessSchema = () => ({
  '@context': 'https://schema.org',
  '@type': ['RealEstateAgent', 'LocalBusiness'],
  '@id': BUSINESS_ID,
  name: site.name,
  description: site.tagline,
  url: site.url,
  image: abs(site.defaultOgImage),
  logo: abs(site.schemaLogo),
  telephone: contact.phoneE164,
  email: contact.email,
  address: postalAddress,
  ...(geo && { geo }),
  hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress())}`,
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: contact.hours.opens,
      closes: contact.hours.closes,
    },
  ],
  priceRange: `₹${pricing.pricePerSqft}/sq ft`,
  areaServed: ['Hosur', 'Bangalore', 'Krishnagiri', 'Shoolagiri'],
  parentOrganization: { '@id': ORG_ID },
  sameAs,
})

/** WebSite + SearchAction. PLACEHOLDER: the site has no search yet — the target points at the
 *  future blog search. (Google retired the sitelinks search box in 2024; this is harmless.) */
export const websiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  name: site.name,
  url: site.url,
  inLanguage: 'en-IN',
  publisher: { '@id': ORG_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/blog?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
})

export const realEstateListingSchema = () => {
  const sizes = plots.map((p) => p.size)
  const remaining = plotsRemaining()
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${site.url}/projects/phase-1#listing`,
    name: `${site.name} Phase 1 — ${masterPlan.totalPlots} managed farm plots across ${masterPlan.phaseAcres} acres`,
    description: hero.subtext,
    url: abs('/projects/phase-1'),
    image: abs(hero.video.poster || site.defaultOgImage),
    datePosted: '2026-01-01', // PLACEHOLDER — listing launch date
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: pricing.currency,
      lowPrice: Math.min(...sizes) * pricing.pricePerSqft,
      highPrice: Math.max(...sizes) * pricing.pricePerSqft,
      offerCount: remaining,
      availability: remaining > 0 ? 'https://schema.org/LimitedAvailability' : 'https://schema.org/SoldOut',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: pricing.pricePerSqft,
        priceCurrency: pricing.currency,
        unitCode: 'FTK', // square foot (UN/CEFACT)
        unitText: 'sq ft',
      },
      seller: { '@id': BUSINESS_ID },
    },
    about: {
      '@type': 'Place',
      name: `${site.name}, Krishnagiri`,
      address: postalAddress,
      ...(geo && { geo }),
    },
  }
}

export const faqSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

/** VideoObject for the hero film and any testimonial videos that have a real URL. */
export const videoSchemas = () => {
  const list = []
  if (hero.video.mp4) {
    list.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: hero.video.name,
      description: hero.video.description,
      thumbnailUrl: abs(hero.video.poster || site.defaultOgImage),
      uploadDate: hero.video.uploadDate,
      contentUrl: abs(hero.video.mp4),
    })
  }
  for (const t of testimonials.items) {
    if (t.type !== 'video' || !t.videoUrl || t.sample) continue
    list.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: `${t.name} on owning a farm plot at ${site.name}`,
      description: t.quote,
      thumbnailUrl: abs(t.thumbnail || site.defaultOgImage),
      uploadDate: t.uploadDate,
      ...(/\.(mp4|webm)$/i.test(t.videoUrl) ? { contentUrl: abs(t.videoUrl) } : { embedUrl: t.videoUrl }),
    })
  }
  return list
}

/** BreadcrumbList for inner pages: Home › [parent] › Page. */
export const breadcrumbSchema = (path) => {
  const page = pages[path]
  if (!page?.crumb) return null
  const items = [{ name: 'Home', url: `${site.url}/` }]
  if (page.parent && page.parent.path !== path) items.push({ name: page.parent.label, url: abs(page.parent.path) })
  items.push({ name: page.crumb, url: abs(path) })
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  }
}
