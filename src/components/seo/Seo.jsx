import { useEffect } from 'react'
import { getRouteMeta, getRouteSchemas } from './head.js'

/**
 * Keeps <head> in sync during client-side navigation.
 * The static HTML for each route already contains the same tags (written by
 * scripts/prerender.mjs from ./head.js), so crawlers never depend on this running.
 *
 *   <Seo path="/about" />          — everything else comes from `pages` in data/config.js
 */
function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function Seo({ path }) {
  useEffect(() => {
    const m = getRouteMeta(path)
    document.title = m.title
    upsertMeta('name', 'description', m.description)
    upsertMeta('name', 'robots', m.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')
    upsertMeta('property', 'og:title', m.title)
    upsertMeta('property', 'og:description', m.description)
    upsertMeta('name', 'twitter:title', m.title)
    upsertMeta('name', 'twitter:description', m.description)

    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (m.canonical) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = m.canonical
      upsertMeta('property', 'og:url', m.canonical)
    } else {
      canonical?.remove()
    }

    document.head.querySelectorAll('script[data-seo]').forEach((n) => n.remove())
    for (const schema of getRouteSchemas(path).filter(Boolean)) {
      const s = document.createElement('script')
      s.type = 'application/ld+json'
      s.dataset.seo = ''
      s.textContent = JSON.stringify(schema)
      document.head.appendChild(s)
    }
  }, [path])

  return null
}
