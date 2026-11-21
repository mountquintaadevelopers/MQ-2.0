import { pages, site } from '@/data/config.js'

/** /sitemap.xml - every indexable route in `pages` (config.js), generated at build time. */
export const dynamic = 'force-static'

export default function sitemap() {
  const lastModified = new Date().toISOString().slice(0, 10)
  return Object.entries(pages)
    .filter(([, p]) => !p.noindex)
    .map(([path, p]) => ({
      url: `${site.url}${path === '/' ? '/' : path}`,
      lastModified,
      priority: Number(p.priority || 0.5),
    }))
}
