import { getRouteSchemas, safeJson } from './head.js'

/**
 * The route's JSON-LD blocks (Organization, LocalBusiness, RealEstateListing, FAQ, Breadcrumbs…),
 * rendered by each route's page.jsx - a Server Component, so they ship as static HTML.
 *   <JsonLd path="/about" />
 */
export function JsonLd({ path }) {
  return getRouteSchemas(path)
    .filter(Boolean)
    .map((schema, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJson(schema) }} />)
}
