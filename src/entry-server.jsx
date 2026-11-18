/**
 * Prerender entry (static site generation). Built with `vite build --ssr` and used only by
 * scripts/prerender.mjs at build time — never shipped to the browser.
 */
import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router'
import App from './App.jsx'
import { pages, site } from './data/config.js'
import { renderHead, analyticsBodyStart } from './components/seo/head.js'

/** Every path to prerender (from config) + the 404 page. */
export const routes = [...Object.keys(pages), '/404']
export const sitePages = pages
export const siteUrl = site.url
export { renderHead, analyticsBodyStart }

/** Render a route to an HTML string, waiting for lazy (code-split) pages to resolve. */
export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    // Never "outline" large Suspense boundaries into hidden <div>s swapped in by script —
    // keep all content inline, in document order, so it is visible without JavaScript.
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  )
  let html = ''
  for await (const chunk of prelude) html += chunk
  return html
}
