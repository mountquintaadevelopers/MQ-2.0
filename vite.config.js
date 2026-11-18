import { existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * `vite preview` serves only exact files plus an SPA fallback, so `/about` would get the
 * homepage HTML instead of the prerendered dist/about/index.html. This mirrors production
 * static hosting: clean URLs → <route>/index.html, unknown routes → 404.html (status 404).
 */
function prerenderedRoutesPreview() {
  return {
    name: 'mq-prerendered-routes-preview',
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const [path, query] = req.url.split('?')
        if (path === '/' || extname(path)) return next()
        const clean = path.replace(/\/$/, '')
        if (existsSync(join('dist', clean, 'index.html'))) {
          req.url = `${clean}/index.html${query ? `?${query}` : ''}`
        } else {
          res.statusCode = 404
          req.url = '/404.html'
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderedRoutesPreview()],
  build: {
    assetsInlineLimit: 4096,
    sourcemap: false,
  },
})
