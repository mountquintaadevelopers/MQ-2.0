/**
 * Static site generation — runs after `vite build` (client) and `vite build --ssr` (server entry).
 *
 * For every route listed in `pages` (src/data/config.js) + /404 it:
 *   1. renders the React app to HTML (lazy pages resolved),
 *   2. injects that route's <head> (title, meta, canonical, OG/Twitter, geo, JSON-LD, analytics),
 *   3. writes dist/<route>/index.html (or dist/index.html, dist/404.html).
 * Then it generates dist/sitemap.xml and removes the temporary server bundle.
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = resolve('dist')
const SSR_ENTRY = resolve('dist-ssr/entry-server.js')

const { render, routes, renderHead, analyticsBodyStart, sitePages, siteUrl } = await import(pathToFileURL(SSR_ENTRY).href)

// Preload the two fonts used above the fold (hero H1 + body text). Vite hashes the filenames,
// so look them up in dist/assets.
const assets = readdirSync(`${DIST}/assets`)
const fontPreloads = ['montserrat-latin-300-normal', 'poppins-latin-400-normal']
  .map((name) => assets.find((f) => f.startsWith(name) && f.endsWith('.woff2')))
  .filter(Boolean)
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`)
  .join('\n    ')
const template = readFileSync(`${DIST}/index.html`, 'utf8').replace('<!--app-font-preload-->', fontPreloads)

for (const route of routes) {
  const appHtml = await render(route)
  const html = template
    .replace('<!--app-head-->', renderHead(route))
    .replace('<!--app-body-start-->', analyticsBodyStart())
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

  const file = route === '/' ? `${DIST}/index.html` : route === '/404' ? `${DIST}/404.html` : `${DIST}${route}/index.html`
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
  console.log(`  prerendered ${route.padEnd(20)} → ${file.replace(DIST, 'dist')}`)
}

// sitemap.xml — every indexable route from config
const today = new Date().toISOString().slice(0, 10)
const indexable = Object.entries(sitePages).filter(([, p]) => !p.noindex)
const urls = indexable
  .map(
    ([path, p]) =>
      `  <url><loc>${siteUrl}${path === '/' ? '/' : path}</loc><lastmod>${today}</lastmod><priority>${p.priority || '0.5'}</priority></url>`
  )
  .join('\n')
writeFileSync(
  `${DIST}/sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
)
console.log(`  sitemap.xml with ${indexable.length} URLs`)

rmSync(resolve('dist-ssr'), { recursive: true, force: true })
