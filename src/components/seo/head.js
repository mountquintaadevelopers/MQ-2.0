/**
 * Per-route <head> definition — the single source used by:
 *   • scripts/prerender.mjs  → writes it into each route's static HTML (what crawlers see)
 *   • <Seo>                  → keeps it in sync during client-side navigation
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
  return { ...page, path, canonical, noindex: false, image: `${site.url}${site.defaultOgImage}` }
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

/* ── String rendering for the prerender step ─────────────────────────────── */

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
// JSON inside <script>: escape "<" so "</script>" can never terminate the block early.
const safeJson = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c')

/** Full set of head tags for a route, as an HTML string. */
export function renderHead(path) {
  const m = getRouteMeta(path)
  const { lat, lng } = site.map
  const tags = [
    `<title>${escText(m.title)}</title>`,
    `<meta name="description" content="${escAttr(m.description)}" />`,
    `<meta name="robots" content="${m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
    m.canonical && `<link rel="canonical" href="${m.canonical}" />`,
    // Open Graph / Twitter
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escAttr(site.name)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escAttr(m.title)}" />`,
    `<meta property="og:description" content="${escAttr(m.description)}" />`,
    m.canonical && `<meta property="og:url" content="${m.canonical}" />`,
    `<meta property="og:image" content="${site.url}${site.defaultOgImage}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escAttr(hero.video.posterAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escAttr(m.title)}" />`,
    `<meta name="twitter:description" content="${escAttr(m.description)}" />`,
    `<meta name="twitter:image" content="${site.url}${site.defaultOgImage}" />`,
    // Local SEO geo tags (position/ICBM only once real coordinates are configured)
    `<meta name="geo.region" content="${site.contact.address.regionCode}" />`,
    `<meta name="geo.placename" content="Krishnagiri" />`,
    lat != null && lng != null && `<meta name="geo.position" content="${lat};${lng}" />`,
    lat != null && lng != null && `<meta name="ICBM" content="${lat}, ${lng}" />`,
    site.analytics.googleSiteVerification &&
      `<meta name="google-site-verification" content="${escAttr(site.analytics.googleSiteVerification)}" />`,
    // Note: the hero photo is deliberately NOT preloaded. The LCP element is the H1 text, so a
    // high-priority image preload only competes with the CSS and fonts the headline needs
    // (measured: Lighthouse mobile 87–88 with the preload vs 90+ without).
    ...getRouteSchemas(path)
      .filter(Boolean)
      .map((s) => `<script type="application/ld+json" data-seo>${safeJson(s)}</script>`),
    analyticsHead(),
  ]
  return tags.filter(Boolean).join('\n    ')
}

/* ── Analytics (injected only when IDs are configured in config.js) ───────── */

export function analyticsHead() {
  const { gtmContainerId: gtm, ga4MeasurementId: ga4, metaPixelId: pixel } = site.analytics
  const out = []
  if (gtm) {
    out.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');</script>`
    )
  }
  if (ga4) {
    out.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');</script>`
    )
  }
  if (pixel) {
    out.push(
      `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');</script>`
    )
  }
  return out.join('\n    ')
}

export function analyticsBodyStart() {
  const { gtmContainerId: gtm, metaPixelId: pixel } = site.analytics
  const out = []
  if (gtm)
    out.push(
      `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
    )
  if (pixel)
    out.push(
      `<noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${pixel}&ev=PageView&noscript=1" /></noscript>`
    )
  return out.join('\n')
}
