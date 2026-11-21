/**
 * Per-route <head> definition - the single source used by every route in src/app:
 *   • routeMetadata(path)  → the route's `metadata` / `generateMetadata` export (title, description,
 *                            robots, canonical, Open Graph, Twitter). Next.js writes it into the
 *                            prerendered HTML and keeps it in sync during client-side navigation.
 *   • <JsonLd path />      → the route's JSON-LD blocks (see ./JsonLd.jsx).
 * Site-wide tags (icons, manifest, theme-color, geo, verification, analytics) live in src/app/layout.jsx.
 */
import { site, pages, hero } from '../../data/config.js'
import {
  organizationSchema,
  localBusinessSchema,
  websiteSchema,
  realEstateListingSchema,
  faqSchema,
  videoSchemas,
  breadcrumbSchema,
} from './schema.js'

const NOT_FOUND = { title: `Page Not Found | ${site.name}`, description: 'The page you are looking for does not exist.', noindex: true }

/** Title, description, canonical etc. for a path. */
export function getRouteMeta(path) {
  const page = pages[path]
  if (!page) return { ...NOT_FOUND, path, canonical: null }
  const canonical = `${site.url}${path === '/' ? '/' : path}`
  return { ...page, path, canonical, noindex: !!page.noindex, image: `${site.url}${site.defaultOgImage}` }
}

/** JSON-LD blocks for a path. */
export function getRouteSchemas(path) {
  const crumbs = breadcrumbSchema(path)
  switch (path) {
    case '/':
      return [organizationSchema(), localBusinessSchema(), websiteSchema(), realEstateListingSchema(), faqSchema(), ...videoSchemas()]
    case '/projects/phase-1':
      return [realEstateListingSchema(), crumbs]
    case '/contact':
      return [localBusinessSchema(), crumbs]
    default:
      return crumbs ? [crumbs] : []
  }
}

/** Next.js Metadata object for a path. */
export function routeMetadata(path) {
  const m = getRouteMeta(path)
  const image = `${site.url}${site.defaultOgImage}`
  return {
    title: m.title,
    description: m.description,
    robots: m.noindex ? { index: false, follow: true } : { index: true, follow: true, 'max-image-preview': 'large' },
    alternates: m.canonical ? { canonical: m.canonical } : undefined,
    openGraph: {
      type: 'website',
      siteName: site.name,
      locale: 'en_IN',
      title: m.title,
      description: m.description,
      url: m.canonical || undefined,
      images: [{ url: image, width: 1200, height: 630, alt: hero.video.posterAlt }],
    },
    twitter: { card: 'summary_large_image', title: m.title, description: m.description, images: [image] },
  }
}

// JSON inside <script>: escape "<" so "</script>" can never terminate the block early.
export const safeJson = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c')
