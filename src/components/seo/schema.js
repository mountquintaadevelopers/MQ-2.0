/**
 * Schema.org JSON-LD builders. Every value comes from src/data/config.js, so structured data
 * always matches the page (and the NAP is identical everywhere).
 * Validate with https://search.google.com/test/rich-results and https://validator.schema.org
 *
 * Deliberate omissions:
 *  • Review / AggregateRating for the business itself - Google ignores "self-serving" reviews
 *    of a LocalBusiness/Organization published on its own site and may treat them as spam.
 *    The Google Reviews badge links to the real Business Profile instead.
 *  • VideoObject / geo are emitted only once real video URLs / coordinates are configured -
 *    publishing incomplete or wrong values is worse than omitting them.
 */
import { site, pages, pricing, masterPlan, plots, plotsRemaining, hero, faqs, testimonials, fullAddress } from '../../data/config.js'
import { cleanSyndication } from '../../lib/blogSeo.js'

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

/** WebSite. (No SearchAction: the site has no search, and Google retired the sitelinks search box in 2024 -
 *  pointing it at a search page that doesn't exist only invites errors in Search Console.) */
export const websiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  name: site.name,
  url: site.url,
  inLanguage: 'en-IN',
  publisher: { '@id': ORG_ID },
})

/**
 * WebPage for a pSEO page (data/pseo): what it is, whose site it's on, who it's about and when it was last
 * updated - and, for the hub and the Sarjapur Road guide, the pages it lists (CollectionPage + ItemList).
 */
export const webPageSchema = (path, page) => {
  const items = page.itemList || []
  return {
    '@context': 'https://schema.org',
    '@type': items.length ? 'CollectionPage' : 'WebPage',
    '@id': `${abs(path)}#webpage`,
    url: abs(path),
    name: page.title,
    description: page.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${site.url}/#website` },
    publisher: { '@id': ORG_ID },
    about: { '@id': BUSINESS_ID },
    ...(page.modified && { dateModified: page.modified }),
    ...(items.length && {
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: items.length,
        itemListElement: items.map((l, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(l.href), name: l.label })),
      },
    }),
  }
}

export const realEstateListingSchema = () => {
  const sizes = plots.map((p) => p.size)
  const remaining = plotsRemaining()
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    // the plots live on View Plots (the old /projects/phase-1 page was removed and redirects there)
    '@id': `${site.url}/view-plots#listing`,
    name: `${site.name} Phase 1 - ${masterPlan.totalPlots} managed farm plots across ${masterPlan.phaseAcres} acres`,
    description: hero.subtext,
    url: abs('/view-plots'),
    image: abs(hero.video.poster || site.defaultOgImage),
    datePosted: '2026-01-01', // PLACEHOLDER - listing launch date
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

/** FAQPage from a list of { q, a } - a page's own questions (the pSEO pages). */
export const faqListSchema = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

export const faqSchema = () => faqListSchema(faqs.items)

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

/* ── The blog (app/(site)/blog/…) ── */

// formatting marks (**bold**, [text](address)) are left out of structured data
const plain = (text) =>
  String(text || '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')

const publisher = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: site.name,
  url: site.url,
  logo: { '@type': 'ImageObject', url: abs(site.schemaLogo) },
})

/** Blog on /blog: the blog and its newest posts. */
export const blogSchema = (posts) => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  '@id': `${site.url}/blog#blog`,
  name: `${site.name} Blog`,
  description: pages['/blog']?.description,
  url: abs('/blog'),
  inLanguage: 'en-IN',
  publisher: publisher(),
  blogPost: posts.slice(0, 20).map((p) => ({
    '@type': 'BlogPosting',
    headline: p.title,
    url: abs(`/blog/${p.slug}`),
    datePublished: p.published_at,
    dateModified: p.updated_at,
    ...(p.cover_image_url && { image: p.cover_image_url }),
  })),
})

/** BlogPosting for one post. `image` = the cover, or the generated share image. */
export const blogPostingSchema = (post, { image, categoryLabel, defaultAuthor }) => {
  const url = abs(`/blog/${post.slug}`)
  const keywords = [post.main_keyword, ...(post.tags || [])].filter(Boolean)
  const alsoOn = cleanSyndication(post.syndication)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title.slice(0, 110),
    description: post.meta_description || post.excerpt,
    image: [abs(image)],
    // the default "Mount Quintaa Team" is the company itself; any other name is a person
    author:
      !post.author_name || post.author_name === defaultAuthor
        ? { '@type': 'Organization', name: site.name, url: site.url }
        : { '@type': 'Person', name: post.author_name },
    publisher: publisher(),
    datePublished: post.published_at,
    dateModified: post.updated_at,
    inLanguage: 'en-IN',
    ...(categoryLabel && { articleSection: categoryLabel }),
    ...(keywords.length && { keywords: keywords.join(', ') }),
    // "Also published on" (Medium, LinkedIn, Quora…): the same article at other addresses
    ...(alsoOn.length && { sameAs: alsoOn.map((copy) => copy.url) }),
  }
}

/** FAQPage from a post's FAQs (null when it has none). */
export const blogFaqSchema = (faqList = []) => {
  const items = faqList.filter((f) => f?.question?.trim() && f?.answer?.trim())
  if (!items.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: plain(f.question), acceptedAnswer: { '@type': 'Answer', text: plain(f.answer) } })),
  }
}

/** Home › Blog › the post (structured data only - the page shows no breadcrumb). */
export const blogBreadcrumbSchema = (post) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { name: 'Home', item: `${site.url}/` },
    { name: 'Blog', item: abs('/blog') },
    { name: post.title, item: abs(`/blog/${post.slug}`) },
  ].map((it, i) => ({ '@type': 'ListItem', position: i + 1, ...it })),
})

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
