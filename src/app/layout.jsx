// Self-hosted fonts (font-display: swap, unicode-range subsets so only the latin files download).
// No third-party font request → faster first paint / LCP.
// One type system, as in the hero: Plus Jakarta Sans for headings, titles and figures (next/font, below) ·
// Poppins for body text and sub-headings (@fontsource).
import '@fontsource/poppins/300.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/500.css'
import '@fontsource/poppins/600.css'
import '@/index.css'
import { Plus_Jakarta_Sans } from 'next/font/google'

import { Layout } from '@/components/layout/Layout.jsx'
import { ToastProvider } from '@/context/ToastContext.jsx'
import { LeadModalProvider } from '@/context/LeadModalContext.jsx'
import { ChatProvider } from '@/context/ChatContext.jsx'
import { Analytics, AnalyticsNoscript } from '@/components/seo/Analytics.jsx'
import { site } from '@/data/config.js'

// Home hero face (headline, subtext, buttons) → `font-hero` / var(--font-hero) in index.css.
// Downloaded and self-hosted by Next.js at build time, preloaded, with a size-matched fallback so
// the swap doesn't shift the layout.
const heroFont = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' })

const { lat, lng } = site.map
const hasCoords = lat != null && lng != null

/** Site-wide <head> tags. Each route adds its own title / description / canonical / OG via `metadata`. */
export const metadata = {
  title: site.name,
  metadataBase: new URL(site.url),
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  manifest: '/manifest.webmanifest',
  verification: site.analytics.googleSiteVerification ? { google: site.analytics.googleSiteVerification } : undefined,
  // Local SEO geo tags (position/ICBM only once real coordinates are configured)
  other: {
    'geo.region': site.contact.address.regionCode,
    'geo.placename': 'Krishnagiri',
    ...(hasCoords ? { 'geo.position': `${lat};${lng}`, ICBM: `${lat}, ${lng}` } : {}),
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: site.themeColor,
}

export default function RootLayout({ children }) {
  return (
    // data-scroll-behavior: Next.js turns off the CSS smooth scrolling while it jumps to the top on navigation.
    // suppressHydrationWarning: the inline script below adds the "js" class before React hydrates.
    <html lang="en-IN" className={heroFont.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Scroll-reveal hides content only when JS runs, so crawlers / no-JS users see everything. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <AnalyticsNoscript />
        <ToastProvider>
          <LeadModalProvider>
            {/* inside the lead modal: an answer can open the site-visit form */}
            <ChatProvider>
              <Layout>{children}</Layout>
            </ChatProvider>
          </LeadModalProvider>
        </ToastProvider>
        <Analytics />
      </body>
    </html>
  )
}
