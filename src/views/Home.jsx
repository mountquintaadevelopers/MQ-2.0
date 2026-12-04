'use client'

import dynamic from 'next/dynamic'
import { Hero } from '../components/sections/home/Hero.jsx'
import { testimonials } from '../data/config.js'

/*
 * Below-the-fold sections are code-split (next/dynamic; Next.js preloads the chunks), which keeps
 * the main bundle small for a fast mobile LCP. They are deliberately NOT wrapped in <Suspense>:
 * React would stream large boundaries out of order (placeholder in place, real content in a hidden
 * <div> swapped in by script), so without one the prerender waits and every section stays inline,
 * in document order, visible without JavaScript.
 */
const AmenitiesBento = dynamic(() => import('../components/sections/home/AmenitiesBento.jsx').then((m) => ({ default: m.AmenitiesBento })))
const WhyUs = dynamic(() => import('../components/sections/home/WhyUs.jsx').then((m) => ({ default: m.WhyUs })))
const Journey = dynamic(() => import('../components/sections/home/Journey.jsx').then((m) => ({ default: m.Journey })))
const Testimonials = dynamic(() => import('../components/sections/home/Testimonials.jsx').then((m) => ({ default: m.Testimonials })))
const Reviews = dynamic(() => import('../components/sections/home/Reviews.jsx').then((m) => ({ default: m.Reviews })))
const Faq = dynamic(() => import('../components/sections/home/Faq.jsx').then((m) => ({ default: m.Faq })))

/**
 * Landing page - editorial luxury layout: two-line section titles (uppercase heading line + sub-heading
 * line), cream sections, one muted accent.
 *  Hero (card row) · Everything for the weekend (amenities bento) · Why Mount Quintaa · From
 *  booking to registration · (owner stories, once there are some) · Reviews · FAQ.
 *  The guided walk through Phase 1 is its own page now (/site-walk, views/Pages.jsx → SiteWalkPage).
 * One <h1> (in Hero); every section has one <h2>; cards/items use <h3>.
 * Title, meta, Open Graph and JSON-LD for "/" come from `pages['/']` in data/config.js.
 */
export default function Home() {
  return <Landing />
}

/**
 * The landing page, shared: the home page uses it as it is; every farmland page (views/Pseo.jsx) passes its
 * own headline, line and questions. (`children`, if any, go under the hero - nothing uses it now.)
 */
export function Landing({ heroTitle, heroSub, heroSubShort, faqs, children }) {
  return (
    <>
      <Hero {...(heroTitle && { title: heroTitle, subtext: heroSub, subtextShort: heroSubShort })} />
      {children}
      <AmenitiesBento />
      <WhyUs duo={{ title: 'Six things worth knowing before you visit' }} />
      <Journey />
      {/* Real owner stories when there are some. (The guided site walk has its own page now: /site-walk) */}
      {testimonials.items.length > 0 && <Testimonials />}
      <Reviews />
      <Faq {...(faqs?.length && { items: faqs })} />
    </>
  )
}
