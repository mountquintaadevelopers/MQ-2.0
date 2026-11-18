import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App.jsx'
// Self-hosted fonts (bundled by Vite, font-display: swap, unicode-range subsets so only the
// latin files download). No third-party font request → faster first paint / LCP.
// The two critical files are <link rel="preload">-ed by scripts/prerender.mjs.
// Headings: Montserrat · sub-headings and body text: Poppins
import '@fontsource/montserrat/300.css'
import '@fontsource/montserrat/400.css'
import '@fontsource/montserrat/500.css'
import '@fontsource/poppins/300.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import './index.css'

/**
 * Browser entry. In production every route is prerendered to static HTML (scripts/prerender.mjs),
 * so we hydrate the existing markup; in `npm run dev` the root is empty and we render normally.
 */
const root = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
