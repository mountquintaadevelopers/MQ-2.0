import { lazy, Suspense } from 'react'
import { Seo } from '../components/seo/Seo.jsx'
import { Hero } from '../components/sections/home/Hero.jsx'
import { CtaSection } from '../components/sections/home/CtaSection.jsx'
import { testimonials } from '../data/config.js'

/*
 * Below-the-fold sections are code-split. Every section is still in the prerendered HTML
 * (the build waits for these chunks), so crawlers and visitors see the full page instantly;
 * in the browser each section hydrates as soon as its chunk arrives. This keeps the main
 * bundle small for a fast mobile LCP. (CtaSection stays eager: its LeadForm is already in the
 * main bundle via the site-wide lead modal.)
 */
const PlotPicker = lazy(() => import('../components/sections/home/PlotPicker.jsx').then((m) => ({ default: m.PlotPicker })))
const AmenitiesBento = lazy(() => import('../components/sections/home/AmenitiesBento.jsx').then((m) => ({ default: m.AmenitiesBento })))
const WhyUs = lazy(() => import('../components/sections/home/WhyUs.jsx').then((m) => ({ default: m.WhyUs })))
const Journey = lazy(() => import('../components/sections/home/Journey.jsx').then((m) => ({ default: m.Journey })))
const GalleryStrip = lazy(() => import('../components/sections/home/GalleryStrip.jsx').then((m) => ({ default: m.GalleryStrip })))
const Testimonials = lazy(() => import('../components/sections/home/Testimonials.jsx').then((m) => ({ default: m.Testimonials })))
const SiteWalk = lazy(() => import('../components/sections/home/SiteWalk.jsx').then((m) => ({ default: m.SiteWalk })))
const Reviews = lazy(() => import('../components/sections/home/Reviews.jsx').then((m) => ({ default: m.Reviews })))
const Faq = lazy(() => import('../components/sections/home/Faq.jsx').then((m) => ({ default: m.Faq })))

/** Placeholder only seen during client-side navigation before a chunk loads. */
const Deferred = ({ children }) => <Suspense fallback={<div className="min-h-[70vh]" aria-hidden="true" />}>{children}</Suspense>

/**
 * Landing page — editorial luxury layout: two-line section titles (uppercase heading line + sub-heading
 * line), cream sections, one muted accent.
 *  Hero (card row) · Which plot is right for you? (bento) · Everything for the weekend (amenities bento) · Why Mount Quintaa · From
 *  booking to registration · Gallery · A walk through Phase 1 · Reviews · FAQ · Let's talk (small closing band).
 * One <h1> (in Hero); every section has one <h2>; cards/items use <h3>.
 * Title, meta, Open Graph and JSON-LD for "/" come from `pages['/']` in data/config.js.
 */
export default function Home() {
  return (
    <>
      <Seo path="/" />
      <Hero />
      <Deferred>
        <PlotPicker />
      </Deferred>
      <Deferred>
        <AmenitiesBento />
      </Deferred>
      <Deferred>
        <WhyUs duo={{ title: 'Six things worth knowing before you visit' }} />
      </Deferred>
      <Deferred>
        <Journey />
      </Deferred>
      <Deferred>
        <GalleryStrip />
      </Deferred>
      {/* Real owner stories when there are some; until then, the guided walk along the real plan */}
      <Deferred>{testimonials.items.length ? <Testimonials /> : <SiteWalk duo={{ title: 'What you’ll see when you visit' }} />}</Deferred>
      <Deferred>
        <Reviews />
      </Deferred>
      <Deferred>
        <Faq />
      </Deferred>
      {/* Closing: let's talk — a small, simple band */}
      <CtaSection talk />
    </>
  )
}
