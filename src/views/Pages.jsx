'use client'

/**
 * Inner pages. All routes exist now (so navigation, breadcrumbs, SEO and the sitemap work
 * end-to-end); replace placeholder content as it becomes available. Each page has exactly one
 * <h1> (in PageHero) and its meta/schema come from `pages` in data/config.js.
 */
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { FileText } from 'lucide-react'
import PlaceholderPage from './PlaceholderPage.jsx'
import { PageHero } from '../components/layout/PageHero.jsx'
import { ViewPlots } from '../components/plots/ViewPlots.jsx'
import { ViewPlotsHero } from '../components/plots/ViewPlotsHero.jsx'
import { PlotSpotlight } from '../components/plots/PlotSpotlight.jsx'
import { PlotSurroundings } from '../components/plots/PlotSurroundings.jsx'
import { Amenities as AmenitiesSection } from '../components/sections/home/Amenities.jsx'
import { StayCottages, StayInteriors } from '../components/sections/StayExperience.jsx'
import { CtaSection } from '../components/sections/home/CtaSection.jsx'
import { SiteWalk } from '../components/sections/home/SiteWalk.jsx'
import { Button } from '../components/ui/Button.jsx'
import { VirtualTour } from '../components/ui/VirtualTour.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'
import { amenities, fullAddress, known, plotPath, plots, site } from '../data/config.js'
import { mailUrl, telUrl } from '../lib/links.js'

/** About - redesigned page lives in its own module. */
export { About } from './About.jsx'

/** "View Plots" - the aerial film, then every plot on the master plan. */
export function ViewPlotsPage() {
  return (
    <>
      <ViewPlotsHero />
      <ViewPlots />
    </>
  )
}

/**
 * "Site Walk" (/site-walk) - the guided walk along the Phase 1 master plan, from the gate to the lake, as its
 * own page (it used to sit on the home page). The walk is the page: its heading is the page's <h1>.
 */
export function SiteWalkPage() {
  return <SiteWalk page duo={{ title: 'What you’ll see when you visit' }} />
}

/** One page per plot: /view-plots/plot-N (slug passed in by src/app/view-plots/[plotSlug]/page.jsx) */
export function PlotPage({ plotSlug }) {
  const plot = plots.find((p) => `plot-${p.id}` === plotSlug)
  if (!plot) return <NotFound />
  return (
    <>
      <PlotSpotlight plot={plot} />
      <PlotSurroundings plot={plot} />
    </>
  )
}

export function AmenitiesPage() {
  return (
    <>
      <PageHero path="/amenities" title="Life at Mount Quintaa" intro={amenities.intro} />
      <AmenitiesSection theme="light" eyebrow={null} title={`${amenities.items.length} things in place before you build`} intro={null} />
      <StayCottages />
      <StayInteriors />
      <CtaSection />
    </>
  )
}

/** Gallery - photos + films, in its own module. */
export { Gallery, GalleryAlbum } from './Gallery.jsx'

export function VirtualTourPage() {
  return (
    <>
      <PageHero
        path="/virtual-tour"
        eyebrow="360° tour"
        title="Walk the plots from anywhere"
        intro="Look around the Phase 1 farm plots in 360°, then come and stand on the one you like."
      />
      <section aria-labelledby="tour-title" className="section-pad">
        <div className="container-luxe">
          <h2 id="tour-title" className="sr-only">
            360° virtual tour
          </h2>
          <VirtualTour />
        </div>
      </section>
    </>
  )
}

/** The blog - its own modules now: views/BlogIndex.jsx (/blog) and views/BlogPost.jsx (/blog/<slug>). */

/** Contact - redesigned page lives in its own module. */
export { Contact } from './Contact.jsx'

export function LegalDocuments() {
  const { openLead } = useLeadModal()
  const docs = [
    [
      'RERA registration certificate',
      known(site.legal.reraNumber) ? `RERA No. ${site.legal.reraNumber}` : 'Registration details for Phase 1',
    ],
    ['Layout approval', 'Layout approval for Phase 1'],
    ['Parent title deed & link documents', 'Chain of title for the Phase 1 land'],
    ['Encumbrance certificate', 'Latest EC from the sub-registrar'],
    ['Approved layout plan', 'Plot dimensions as sanctioned'],
  ]
  return (
    <>
      <PageHero
        path="/legal-documents"
        eyebrow="Transparency"
        title="Legal documents and approvals"
        intro="Every document your lawyer will ask for - shared within 15 days of booking, before any further payment."
      />
      <section aria-labelledby="docs-title" className="section-pad">
        <div className="container-luxe max-w-4xl">
          <h2 id="docs-title" className="text-4xl text-forest">
            Documents available for verification
          </h2>
          {/* PLACEHOLDER - link PDFs here once they are cleared for publication. */}
          <ul className="mt-8 divide-y divide-forest/10 border-y border-forest/10">
            {docs.map(([name, note]) => (
              <li key={name} className="flex items-center gap-4 py-5">
                <FileText className="size-6 shrink-0 text-gold-dark" strokeWidth={1.5} aria-hidden="true" />
                <div className="flex-1">
                  <h3 className="font-sans text-base font-semibold text-charcoal">{name}</h3>
                  <p className="text-sm text-stone">{note}</p>
                </div>
                <span className="text-sm font-semibold text-gold-dark">On request</span>
              </li>
            ))}
          </ul>
          <Button className="mt-10" onClick={() => openLead('visit')}>
            Book a Site Visit
          </Button>
        </div>
      </section>
    </>
  )
}

/** The date the Privacy Policy and the Terms were last changed - update it with any change to either. */
const LEGAL_UPDATED = '23 November 2026'

/**
 * Privacy Policy and Terms: the inner-page title band, then the text in one readable column. Section headings
 * 22px on phones, larger from tablets; lists are plain lines (no bullets - site rule), each led by a bold phrase.
 * Structure modelled on a reference the owner chose (privacy: collect, use, consent to contact, sharing,
 * security, rights, cookies, contact; terms: use, enquiries, accuracy, IP, liability, privacy, law, contact),
 * written for Mount Quintaa and what this site actually does. PLACEHOLDER - have a legal advisor review it.
 */
function LegalPage({ path, title, children }) {
  return (
    <>
      <PageHero path={path} title={title} intro={`Last updated: ${LEGAL_UPDATED}`} />
      <section className="section-pad">
        <div className="container-luxe">
          <div className="mx-auto max-w-3xl space-y-5 leading-relaxed text-stone [&_a]:font-medium [&_a]:text-charcoal [&_a]:underline [&_a]:decoration-olive/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-olive [&_h2]:mt-10 [&_h2]:text-[22px] [&_h2]:text-forest sm:[&_h2]:text-3xl [&_li+li]:mt-2.5 [&_li_b]:font-semibold [&_li_b]:text-charcoal">
            {children}
          </div>
        </div>
      </section>
    </>
  )
}

/** "How to reach us" - the same lines at the foot of both pages. */
function LegalContact() {
  const { contact } = site
  return (
    <>
      <p>
        Email <a href={mailUrl}>{contact.email}</a> or call <a href={telUrl}>{contact.phoneDisplay}</a> (every day,{' '}
        {contact.hours.display.replace(/^Visits daily /, '').replace('AM-', 'AM - ')}).
      </p>
      <p>
        {site.legalName}, {fullAddress()}.
      </p>
    </>
  )
}

export function PrivacyPolicy() {
  const { contact } = site
  return (
    <LegalPage path="/privacy-policy" title="Privacy policy">
      <p>
        This policy explains what {site.name} collects when you use this website, why we collect it, who we share it with and the choices
        you have. By using the website or sending us your details, you agree to it.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li>
          <b>What you tell us.</b> Your name, phone number and email, and what you share in a form - your budget, a preferred visit date,
          how many people are coming and what you&apos;re interested in. In the chat, your name and number when you ask us to call you back.
          If you write a review, your name, where you&apos;re from, your rating and your words.
        </li>
        <li>
          <b>Where you came from.</b> The page you sent a form from, and the advert or link that brought you to the site (its campaign
          tags).
        </li>
        <li>
          <b>How the site is used.</b> When analytics are switched on, cookies from Google and Meta count visits and measure how our adverts
          perform.
        </li>
        <li>
          <b>Kept in your browser only.</b> A few small items that make the site work smoothly - your chat conversation, the link that
          brought you and your place on a page. These stay on your device and are not sent to us.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To reply to your enquiry and call or WhatsApp you back.</li>
        <li>To arrange and confirm your site visit.</li>
        <li>To send what you asked for - the price sheet, plot details, plans or documents.</li>
        <li>To tell you about {site.name} plots, updates and offers, until you ask us to stop.</li>
        <li>To understand which pages and adverts help people, and improve them.</li>
        <li>To meet our legal obligations, including when you buy a plot.</li>
      </ul>

      <h2>Your consent to be contacted</h2>
      <p>
        When you send us a form, ask for a call back in the chat or contact us in any other way, you agree that {site.name} and its team may
        contact you by phone call, SMS, WhatsApp or email about your enquiry and our projects - even if your number is registered on the
        National Do Not Call (NDNC / DND) list. You can ask us to stop at any time.
      </p>

      <h2>Who we share it with</h2>
      <p>We don&apos;t sell, rent or trade your details. We share them only with:</p>
      <ul>
        <li>
          <b>Our own team</b> - the people who answer enquiries and take you around the estate.
        </li>
        <li>
          <b>Service providers</b> who run parts of the website and our records for us - hosting, our database, email and messaging tools -
          and only for that work.
        </li>
        <li>
          <b>Lawyers, banks and authorities</b> - when you buy a plot, or when the law requires it.
        </li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        For as long as we need it to handle your enquiry and any purchase, and afterwards for as long as the law requires. If you ask us to
        delete it sooner, we will, unless the law requires us to keep it.
      </p>

      <h2>How we protect it</h2>
      <p>
        The website uses a secure connection (HTTPS), and only our team can see the enquiries. We take reasonable care, but no website or
        online service is completely secure, so we can&apos;t promise absolute security.
      </p>

      <h2>Your choices and rights</h2>
      <ul>
        <li>
          <b>Browse freely.</b> You can use the whole website without giving us any details.
        </li>
        <li>
          <b>See, correct or delete.</b> Ask us what details we hold about you, and to correct or delete them.
        </li>
        <li>
          <b>Stop messages.</b> Ask us to stop calls, SMS, WhatsApp or emails about offers at any time - just tell us, or reply to any of our
          messages.
        </li>
        <li>
          <b>Withdraw your consent.</b> Tell us and we&apos;ll stop using your details for anything that relied on it.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        Cookies and similar browser storage help the site work and, when analytics are on, tell us how it&apos;s used. You can block or clear
        them in your browser settings. The site still works, though some things - like the chat remembering your conversation - may not.
      </p>

      <h2>Children</h2>
      <p>This website is meant for adults. We don&apos;t knowingly collect details from anyone under 18.</p>

      <h2>Changes to this policy</h2>
      <p>We may update this policy from time to time. The date at the top of the page shows when it last changed.</p>

      <h2>Questions and complaints</h2>
      <p>For any question, request or complaint about your details, contact us - we&apos;ll reply as soon as we can.</p>
      <LegalContact />
      <p>
        Also see our <Link href="/terms">terms and conditions</Link>. For anything not about your data, {contact.email} reaches the same
        team.
      </p>
    </LegalPage>
  )
}

export function Terms() {
  return (
    <LegalPage path="/terms" title="Terms and conditions">
      <p>
        These terms apply to your use of this website. By using it, you accept them - if you don&apos;t, please don&apos;t use the website.
      </p>

      <h2>Using this website</h2>
      <p>
        The website is here to give you general information about {site.name}. Please don&apos;t misuse it - no attempts to break into it or
        disrupt it, no copying its content in bulk, no false enquiries and nothing that could harm it or other visitors.
      </p>

      <h2>Enquiries and contacting you</h2>
      <p>
        When you send us a form, ask for a call back in the chat or contact us in any other way, you agree that {site.name} and its team may
        contact you by phone call, SMS, WhatsApp or email about your enquiry, our projects and our services - even if your number is
        registered on the National Do Not Call (NDNC / DND) list. You can ask us to stop at any time.
      </p>

      <h2>Information on this website</h2>
      <p>{site.legal.disclaimer}</p>
      <p>
        Photos marked as artist&apos;s impressions, plans and films show what is planned and may differ from what is built. Drive times are
        approximate, and offers and timelines can change without notice. Please confirm the details with our team and in the documents
        before you decide.
      </p>

      <h2>Bookings</h2>
      <p>
        Nothing on this website is an offer, invitation or contract for sale. A plot is booked only through a booking form and the agreement
        of sale signed between you and {site.legalName}. Payments, refunds and cancellations follow that agreement, and it takes precedence
        over anything on this website.
      </p>

      {known(site.legal.reraNumber) && (
        <>
          <h2>Approvals</h2>
          <p>
            RERA No. {site.legal.reraNumber}
            {known(site.legal.dtcpNumber) && `. DTCP ${site.legal.dtcpNumber}`}.
          </p>
        </>
      )}

      <h2>Our content</h2>
      <p>
        The {site.name} name and logo, and the website&apos;s photos, films, plans, designs and text belong to {site.legalName} or are used
        with permission. Please don&apos;t copy, reuse or publish them without our written consent.
      </p>

      <h2>Links to other websites</h2>
      <p>
        The website links to other services - such as Google Maps, WhatsApp and YouTube. We don&apos;t control them and aren&apos;t responsible
        for their content or how they use your data.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        As far as the law allows, {site.legalName} is not liable for any loss or damage - direct or indirect - that comes from using this
        website, from being unable to use it, or from relying on its information.
      </p>

      <h2>Your privacy</h2>
      <p>
        Our <Link href="/privacy-policy">privacy policy</Link> explains how we handle the details you share with us. By using the website
        and contacting us, you accept it.
      </p>

      <h2>Changes to these terms</h2>
      <p>We may update these terms from time to time. The date at the top of the page shows when they last changed.</p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of India. Any dispute about them or this website will be handled by the courts in Bengaluru,
        Karnataka.
      </p>

      <h2>Contact us</h2>
      <LegalContact />
    </LegalPage>
  )
}

/** 404 - light and centred like the home page's top: "4 (the logo's circle) 4", the title, one line, Back to
 *  home and View plots. Starts below the navbar. Styles: index.css → nf-*. */
export function NotFound() {
  return (
    <section aria-labelledby="nf-title" className="nf bg-white">
      <div className="container-luxe text-center">
        <p className="nf-code" aria-hidden="true">
          4
          <img src={site.logo.mark} alt="" width={182} height={160} decoding="async" className="nf-mark" />4
        </p>
        <h1 id="nf-title" className="duo hq-title mx-auto max-w-3xl">
          <span className="duo-main block text-forest">We couldn’t find that page</span>
        </h1>
        <p className="hq-sub mx-auto mt-5 max-w-xl font-sans text-[0.95rem] leading-7 text-stone">
          The link may be old or mistyped, or the page has moved.
        </p>
        <div className="hq-ctas mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn glass-btn glass-light inline-flex h-11 items-center rounded-full border border-transparent px-6 text-sm font-semibold active:scale-[0.98]">
            Back to home
          </Link>
          <Link href="/view-plots" className="btn glass-btn glass-olive inline-flex h-11 items-center rounded-full border border-transparent px-6 text-sm font-semibold active:scale-[0.98]">
            View plots
          </Link>
        </div>
      </div>
    </section>
  )
}
