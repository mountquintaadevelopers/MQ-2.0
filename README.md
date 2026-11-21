# Mount Quintaa — Website

Landing page and routed site shell for **Mount Quintaa**, a managed farm-plot project near Veppanapalli, Nirmalvadi, Krishnagiri District, Tamil Nadu 635121.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · lucide-react icons · self-hosted fonts, one type system site-wide: Plus Jakarta Sans for headings, titles and figures (`next/font`, see `app/layout.jsx`) and Poppins for body text (@fontsource). Every route is **statically prerendered (SSG)** at build time. Requires Node.js ≥ 20.9.

```bash
npm install
npm run dev        # http://localhost:3000  (dev server with hot reload)
npm run build      # prerender every route + sitemap.xml → .next/
npm run start      # serve the production build locally
npm run format     # Prettier
```

### How pages are rendered

Every route ships as complete static HTML with its own `<head>`, so crawlers and no-JS visitors get everything:

1. Each route in `src/app/` exports `metadata` (title, description, canonical, robots, Open Graph, Twitter) built from `pages` in `config.js` by `seo/head.js`, and renders its JSON-LD with `<JsonLd>`.
2. `next build` prerenders every route, including one page per plot and per gallery album (`generateStaticParams`), and generates `sitemap.xml`.
3. The browser then _hydrates_ the HTML; links navigate client-side and Next.js keeps `<head>` in sync.

The page components themselves live in `src/views/` (client components); the files in `src/app/` are thin route wrappers.

---

## Folder structure

```
├── next.config.mjs            Next.js config
├── postcss.config.mjs         Tailwind CSS v4 via @tailwindcss/postcss
├── jsconfig.json              "@/…" import alias → src/
├── scripts/
│   └── make-placeholder-pdfs.mjs
├── public/
│   ├── downloads/             Brochure + price-sheet PDFs (placeholders)
│   ├── icons/                 favicon-32, apple-touch-icon, 192/512 + maskable app icons
│   ├── og-image.jpg           1200×630 social card (interim brand card)
│   ├── manifest.webmanifest   Web app manifest
│   └── favicon.svg, robots.txt
└── src/
    ├── app/                   ROUTES (Next.js App Router) — one folder per URL
    │   ├── layout.jsx         <html>/<head>: fonts, global CSS, icons, theme-color, geo tags,
    │   │                      analytics; wraps every page in the providers + site Layout
    │   ├── page.jsx           "/"   ·  about/ · projects/phase-1/ · view-plots/ · amenities/ ·
    │   │                      gallery/ · virtual-tour/ · blog/ · contact/ · legal-documents/ ·
    │   │                      privacy-policy/ · terms/ (each: page.jsx = metadata + JSON-LD + view)
    │   ├── view-plots/[plotSlug]/  one prerendered page per plot (generateStaticParams)
    │   ├── gallery/[album]/   one prerendered page per album (generateStaticParams)
    │   ├── not-found.jsx      404 page (real 404 status)
    │   └── sitemap.js         /sitemap.xml from `pages` in config.js
    ├── data/config.js         ★ THE ONLY CONTENT FILE ★ brand, NAP, SEO per route, analytics IDs,
    │                            nav, every section's copy, stats, plots, FAQs, testimonials, RERA
    ├── index.css              Design tokens (@theme), grain, gold divider, reveal, reduced motion
    ├── components/
    │   ├── layout/            Header, Footer, Layout, PageHero (breadcrumbs), Logo,
    │   │                      FloatingActions (phone action bar: Call · WhatsApp · Book Visit), ExitIntent
    │   ├── ui/                Button · SectionHeading · Card · Modal · Accordion · Counter ·
    │   │                      FormField · Media (picture/AVIF/WebP + labelled placeholders) ·
    │   │                      MapEmbed (click-to-load facade) · VirtualTour · Reveal · icons
    │   ├── forms/LeadForm.jsx The ONE lead form (site visit, brochure, price sheet, plot enquiry)
    │   ├── plots/             PlotsExplorer (tabs, counter, compare) · MasterPlan (plan image + clickable SVG) ·
    │   │                      PlotDetail (size · status · reservation plan — no prices) · PlotFilters · PriceList (“All Plots”) · CompareModal · pricing.js
    │   ├── sections/home/     Hero · TrustBar · KeyNumbers · Location · Plots · Amenities ·
    │   │                      WhyUs · Testimonials · CtaSection · Faq
    │   └── seo/               head.js (per-route metadata) · schema.js (JSON-LD) · JsonLd.jsx ·
    │                          Analytics.jsx (GTM / GA4 / Meta Pixel)
    ├── context/               LeadModalContext (openLead('visit'|'brochure'|'priceSheet'|'plot'|'tour'))
    │                          ToastContext
    ├── hooks/                 useInView · useScrolled · useParallax · useMediaQuery · useReducedMotion
    ├── lib/                   submitLead (webhook + UTM) · analytics (GA4/GTM/Pixel Lead events) ·
    │                          validation (Indian phone format) · links (WhatsApp/tel/maps) · format (₹)
    └── views/                 Page components: Home · About · Gallery · Pages (the other inner pages) ·
                               PlaceholderPage. (Not "pages/" — Next.js would treat that as routes.)
```

Routes: `/`, `/about`, `/projects/phase-1`, `/view-plots` (+ `/view-plots/plot-N`), `/amenities`, `/gallery` (+ `/gallery/<album>`), `/virtual-tour`, `/blog`, `/contact`, `/legal-documents`, `/privacy-policy`, `/terms`, plus a 404 page. **To add a page**, do three things:

1. Add it to `pages` in `config.js`. That gives it SEO and a sitemap entry.
2. Create the component in `src/views/`, then add `src/app/<route>/page.jsx` (copy any existing one: it exports `metadata = routeMetadata('/<route>')` and renders `<JsonLd path="/<route>" />` plus your component).
3. Link it from `nav` or `footerLinks`.

---

## SEO implementation

| Requirement                                                                                                                                                                                                                                               | Where                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Per-route title, description, canonical, robots, OG (1200×630), Twitter card, `og:locale=en_IN`                                                                                                                                                           | `pages` in `config.js` → `seo/head.js` → each route's `metadata` |
| Geo meta (`geo.region=IN-TN`, `geo.placename`; `geo.position`/`ICBM` once coordinates are set)                                                                                                                                                            | `app/layout.jsx`                       |
| Favicon set, apple-touch-icon, manifest, theme-color                                                                                                                                                                                                      | `app/layout.jsx`, `public/`            |
| **Exactly one H1** (hero: "Managed Farm Plots near Hosur & Bangalore"), one H2 per section, H3 for cards                                                                                                                                                  | components (verified in built HTML)    |
| JSON-LD: Organization, RealEstateAgent/LocalBusiness (hours 09:30–18:30 daily), RealEstateListing (₹499/sq ft unit price, AggregateOffer, availability), FAQPage, WebSite + SearchAction, BreadcrumbList (inner pages), VideoObject (when videos are set) | `seo/schema.js`                        |
| Server-rendered counters (final values in HTML, never 0), FAQ answers in HTML                                                                                                                                                                             | `Counter.jsx`, `Accordion.jsx`         |
| sitemap.xml (generated), robots.txt, clean URLs, real 404 status                                                                                                                                                                                          | `app/sitemap.js`, `public/`            |
| GA4, GTM, Meta Pixel, Search Console verification (injected only when IDs are set); "Lead" events on form success                                                                                                                                         | `site.analytics`, `lib/analytics.js`   |
| NAP identical everywhere                                                                                                                                                                                                                                  | `site.contact` + `fullAddress()`       |

**Deliberately omitted (Google guidelines):**

- **Review/AggregateRating schema for the business itself.** Google ignores self-serving reviews a business publishes about itself, and may treat them as spam. The Google Reviews badge links to your real Business Profile instead.
- **VideoObject and geo schema** until the real video URLs and coordinates exist. Publishing incomplete or wrong structured data is worse than omitting it.

### Performance (Lighthouse mobile, measured on the earlier Vite build — re-measure on Next.js)

**Performance 91–92 · Accessibility 100 · Best Practices 100 · SEO 100** (LCP ≈ 2.9 s, TBT ≤ 20 ms, CLS 0). Real CDN hosting with Brotli compression should score higher. The main levers are already in place:

- prerendered HTML, with an LCP H1 that isn't animated in
- self-hosted fonts (no third-party font request)
- below-the-fold home sections code-split (`next/dynamic`), yet still inline in the HTML
- a click-to-load map facade instead of an eager Google Maps iframe
- a lazy virtual-tour iframe
- a hero video that loads only after hydration and never on data-saver or slow connections

**Keep it there when adding media:**

- Use WebP/AVIF images with `srcSet`, `sizes`, `width` and `height` via `<Media>`.
- Keep the hero MP4 under about 6 MB and the poster under about 150 KB.

---

## Editing content

Everything lives in **`src/data/config.js`**: copy, stats, plots (`status`: available / reserved / sold), FAQs, testimonials, social links, RERA/DTCP numbers, form options (budget, visitors, interests), analytics IDs and per-page SEO.

- **Images:** put files in `/public/images` and set `image`/`poster`/`thumbnail` plus a descriptive `alt`. Until then a clearly labelled "Photo placeholder" is shown.
- **Hero video:** set `hero.video.mp4`, `webm` and `poster`.
- **360° tour:** set `virtualTour.embedUrl` (Matterport / Kuula / Street View / YouTube 360). Until then the "Coming soon — book a site visit" fallback shows in the hero modal, the Phase 1 tab and `/virtual-tour`.
- **Master plan:** the site shows a cleaned copy of the Phase 1 plan (`phase-1-plan-clean.webp/.png`: legend and logo removed, empty left margin cropped). The original is kept next to it as `phase-1-master-plan.png`. Each plot's clickable outline (`plots[].shape.points`) was traced from that image in its own pixel coordinates. The outlines are in the original 577×817 coordinates, and `masterPlan.viewBox` (`95 0 482 817`) is the crop window. If you swap in a higher-resolution plan, scale the points and the viewBox by the same factor.
- **Prices are hidden** in the master plan & availability section (shown as “Price on request”). What visitors see instead is `pricing.reservation` in config: the ₹50,000 advance and the three steps (reserve → legal procedure within 15 days → one-time full payment in 75–100 days). `pricing.pricePerSqft` is still used by the homepage meta description, the price FAQ and the structured data — remove it there too if prices should be hidden site-wide.

### Leads

All forms go through `submitLead()`, which POSTs JSON to `NEXT_PUBLIC_LEAD_WEBHOOK_URL` (set it in `.env.local`; see `.env.example`):

```json
{
  "formType": "siteVisit | consultation | brochure | priceSheet | plotEnquiry | exitIntentBrochure",
  "name": "…",
  "phone": "9876543210",
  "email": "…",
  "budget": "₹50–60 Lakh",
  "plotId": "Plot 7",
  "date": "2026-11-20",
  "visitors": "2",
  "interest": "Weekend Villa",
  "callback": true,
  "page": "/",
  "utm": { "utm_source": "…" },
  "submittedAt": "…"
}
```

**Google Sheet in 5 minutes:**

1. Open the sheet, then **Extensions → Apps Script**.
2. Paste the code below.
3. Choose **Deploy → Web app**, set "Execute as" to _Me_ and access to _Anyone_.
4. Use the resulting `/exec` URL as the webhook.

```js
function doPost(e) {
  const d = JSON.parse(e.postData.contents)
  SpreadsheetApp.getActive()
    .getSheets()[0]
    .appendRow([
      new Date(),
      d.formType,
      d.name,
      d.phone,
      d.email,
      d.budget,
      d.plotId,
      d.date,
      d.visitors,
      d.interest,
      d.callback,
      d.page,
      JSON.stringify(d.utm),
    ])
  return ContentService.createTextOutput('ok')
}
```

On success, these events fire: `dataLayer {event:'lead'}`, GA4 `generate_lead` (GA4's recommended name for a lead) and Meta Pixel `Lead`.

Phone validation accepts Indian mobiles (10 digits starting 6–9, with optional +91 or 0). Because the FAQ addresses NRI buyers, it also accepts `+<country code>` numbers. Spam protection is a honeypot field.

### Deployment

- **Vercel:** import the project; it detects Next.js automatically (no config needed). Set `NEXT_PUBLIC_LEAD_WEBHOOK_URL` in the project's environment variables.
- **Netlify:** also detects Next.js automatically.
- **Your own server:** `npm run build && npm run start` (Node.js ≥ 20.9).
- **Plain static hosting (Apache/Nginx/S3):** add `output: 'export'` to `next.config.mjs`; `npm run build` then writes the static site to `out/`. Serve `<path>.html` for clean URLs and `404.html` with status 404 for unknown paths.

Unknown URLs (including plots and albums that don't exist) return a true 404.

---

## ✅ Placeholders to replace before launch

Search the code for `PLACEHOLDER` (most are in `src/data/config.js`).

**Legal & trust (must be true before go-live)**

- [ ] `site.legal.reraNumber` and `dtcpNumber`, shown in the trust bar, FAQ, footer and legal pages. The homepage meta description says "RERA approved", so only publish once that's true.
- [ ] Remove "Bank Loan Assistance" from `trustBar` if it's not offered.
- [ ] Review the Privacy Policy and Terms with a lawyer, and set `site.legalName`.
- [ ] Have sales/legal approve every FAQ answer (NRI eligibility, charges, construction rules, MQ Hospitality terms).
- [ ] Link the `/legal-documents` entries to PDFs once they're cleared for publication.

**Location**

- [ ] Set `site.map.lat` and `lng` to the exact site entrance. This enables `geo.position`/`ICBM`, schema geo data and exact directions.
- [x] Distances in `location.driveTimes` and FAQ #2: Hosur 62.4 km, Electronic City 86.6 km, airport 137 km, Krishnagiri 22.7 km, NH-44 1.09 km, hospital 750 m, school 2 km.
- [ ] Optional: names of the nearest hospital and school (`location.driveTimes`).
- [ ] Replace the `stats` placeholder "XXXX acres of forest belt". ("62.4 km from Hosur" is set.)

**Media**

The site currently uses **representative stock photos** from Unsplash (free for commercial use under the Unsplash License) as stand-ins: the hero, amenities feature, Why Us cards, CTA background, 360° tour thumbnail, video-testimonial stills and the gallery.

- **Where they live:** `public/images/stock/`.
- **Labels:** the on-page "Representative image" tags have been removed at the client's request, so replace these stock photos with real estate photography before launch — buyers may otherwise take them as photos of the site.
- **To replace one:** put the real photo in `public/images/`, not `stock/`, and update its path and `alt` in `config.js`.
- **Testimonials:** they deliberately have no faces. Real owner photos must come from the owners themselves.

- [ ] Hero drone film (`hero.video.mp4`, `webm`) and its poster image. Also fill in the `name`, `description` and `uploadDate` used by the VideoObject schema.
- [ ] Photos for the amenities, the Why Us feature cards, the CTA background (`cta.image`) and the gallery.
- [ ] Replace `public/og-image.jpg` with a photo-based 1200×630 card. The current one is an interim brand card.
- [ ] 360° tour embed URL and thumbnail (`virtualTour`).
- [x] Real Phase 1 master-plan image and plot sizes (from the plan supplied). Plot outlines traced and clickable.
- [ ] **Plot statuses** in `plots` are **samples** (sold: 2, 6, 10, 18, 25, 31 · reserved: 4, 12, 21, 28, 33). Set the real ones.
- [ ] **Facing** for each plot (`facing: null` shows "TBC").
- [ ] **Reservation terms** (`pricing.reservation`): confirm the ₹50,000 advance, the 15-day legal procedure and the 75–100 day one-time payment window with sales/legal.
- [ ] **Plot features** (Stream-side, Lake-side, Near Park…) were read from the plan. Confirm them with sales.
- [ ] Final brochure and price-sheet PDFs in `public/downloads/`.
- [ ] Logo file (`site.logo.src`) and `site.schemaLogo`, if different from the generated icon.

**Testimonials & reviews**

- [ ] Real, consented owners: full name, city, real photo, rating and quote. Then set `sample: false`.
- [ ] Video testimonial URLs with `.vtt` captions, or captions uploaded to YouTube.
- [ ] Google Reviews `rating`, `count` and Business Profile `url`. Set `enabled: false` until real figures exist.

**Integrations**

- [ ] `NEXT_PUBLIC_LEAD_WEBHOOK_URL` in `.env.local` (and in your host's environment variables).
- [ ] `site.analytics`: GTM container, GA4 ID, Meta Pixel ID and Search Console verification token.
- [ ] Confirm the social profile URLs in `site.social`.
- [ ] `site.url` (production domain), plus `datePosted` in `seo/schema.js`.
- [ ] Optional: a real site search, so the WebSite SearchAction points somewhere real.
#   M Q - 2 . 0  
 