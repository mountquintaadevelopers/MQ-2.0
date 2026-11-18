import { useParams } from 'react-router'
/**
 * Inner pages. All routes exist now (so navigation, breadcrumbs, SEO and the sitemap work
 * end-to-end); replace placeholder content as it becomes available. Each page has exactly one
 * <h1> (in PageHero) and its meta/schema come from `pages` in data/config.js.
 */
import { FileText } from 'lucide-react'
import PlaceholderPage from './PlaceholderPage.jsx'
import { Seo } from '../components/seo/Seo.jsx'
import { PageHero } from '../components/layout/PageHero.jsx'
import { PlotsExplorer } from '../components/plots/PlotsExplorer.jsx'
import { ViewPlots } from '../components/plots/ViewPlots.jsx'
import { ViewPlotsHero } from '../components/plots/ViewPlotsHero.jsx'
import { PlotSpotlight } from '../components/plots/PlotSpotlight.jsx'
import { PlotSurroundings } from '../components/plots/PlotSurroundings.jsx'
import { Amenities as AmenitiesSection } from '../components/sections/home/Amenities.jsx'
import { Location } from '../components/sections/home/Location.jsx'
import { StayCottages, StayInteriors } from '../components/sections/StayExperience.jsx'
import { CtaSection } from '../components/sections/home/CtaSection.jsx'
import { Button } from '../components/ui/Button.jsx'
import { VirtualTour } from '../components/ui/VirtualTour.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'
import { amenities, fullAddress, known, plotPath, plots, site } from '../data/config.js'

/** About — redesigned page lives in its own module. */
export { About } from './About.jsx'

export function Phase1() {
  return (
    <>
      <Seo path="/projects/phase-1" />
      <PageHero
        path="/projects/phase-1"
        eyebrow="Projects"
        title="The Phase 1 plan, and what’s still available"
        intro="All 33 plots on the master plan — size, facing and live status, plus how booking and payment work."
      />
      <section aria-labelledby="phase1-plots" className="section-pad bg-sand-mid">
        <div className="container-luxe">
          <h2 id="phase1-plots" className="sr-only">
            Phase 1 plots, master plan and 360° tour
          </h2>
          <PlotsExplorer />
        </div>
      </section>
      <CtaSection />
    </>
  )
}

/** "View Plots" — every plot on the plan, colour-coded, with Premium / Mountain view filters. */
export function ViewPlotsPage() {
  return (
    <>
      <Seo path="/view-plots" />
      <ViewPlotsHero />
      <ViewPlots />
    </>
  )
}

/** One page per plot: /view-plots/plot-N */
export function PlotPage() {
  const { plotSlug } = useParams()
  const plot = plots.find((p) => `plot-${p.id}` === plotSlug)
  if (!plot) return <NotFound />
  return (
    <>
      <Seo path={plotPath(plot)} />
      <PlotSpotlight plot={plot} />
      <PlotSurroundings plot={plot} />
    </>
  )
}

export function AmenitiesPage() {
  return (
    <>
      <Seo path="/amenities" />
      <PageHero path="/amenities" title="Life at Mount Quintaa" intro={amenities.intro} />
      <AmenitiesSection theme="light" eyebrow={null} title={`${amenities.items.length} things in place before you build`} intro={null} />
      <StayCottages />
      <StayInteriors />
      <CtaSection />
    </>
  )
}

/** Gallery — photos + films, in its own module. */
export { Gallery, GalleryAlbum } from './Gallery.jsx'

export function VirtualTourPage() {
  return (
    <>
      <Seo path="/virtual-tour" />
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

export function Blog() {
  return (
    <PlaceholderPage
      path="/blog"
      eyebrow="Journal"
      title="Notes from the land"
      intro="Guides on buying farmland near Bangalore and Hosur, weekend homes and rental income. First articles coming soon."
    />
  )
}

export function Contact() {
  return (
    <>
      <Seo path="/contact" />
      <PageHero
        path="/contact"
        eyebrow="Contact"
        title="Come and walk the land"
        intro={`${site.contact.hours.display}. Call ${site.contact.phoneDisplay} or book a slot below.`}
      />
      <CtaSection full />
      <Location bg="bg-sand-mid" />
    </>
  )
}

export function LegalDocuments() {
  const { openLead } = useLeadModal()
  const docs = [
    [
      'RERA registration certificate',
      known(site.legal.reraNumber) ? `RERA No. ${site.legal.reraNumber}` : 'Registration details for Phase 1',
    ],
    ['DTCP layout approval', known(site.legal.dtcpNumber) ? `Approval ${site.legal.dtcpNumber}` : 'Layout approval for Phase 1'],
    ['Parent title deed & link documents', 'Chain of title for the Phase 1 land'],
    ['Encumbrance certificate', 'Latest EC from the sub-registrar'],
    ['Approved layout plan', 'Plot dimensions as sanctioned'],
  ]
  return (
    <>
      <Seo path="/legal-documents" />
      <PageHero
        path="/legal-documents"
        eyebrow="Transparency"
        title="Legal documents and approvals"
        intro="Every document your lawyer will ask for — shared before you pay anything."
      />
      <section aria-labelledby="docs-title" className="section-pad">
        <div className="container-luxe max-w-4xl">
          <h2 id="docs-title" className="text-4xl text-forest">
            Documents available for verification
          </h2>
          {/* PLACEHOLDER — link PDFs here once they are cleared for publication. */}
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

function LegalPage({ path, title, children }) {
  return (
    <>
      <Seo path={path} />
      <PageHero path={path} title={title} />
      <section className="section-pad">
        <div className="container-luxe">
          <div className="mx-auto max-w-3xl space-y-5 leading-relaxed text-stone [&_h2]:mt-10 [&_h2]:text-3xl [&_h2]:text-forest">
            {/* PLACEHOLDER — have your legal advisor review this text before launch. */}
            {children}
          </div>
        </div>
      </section>
    </>
  )
}

export function PrivacyPolicy() {
  return (
    <LegalPage path="/privacy-policy" title="Privacy policy">
      <h2>Information we collect</h2>
      <p>
        When you submit a form we collect what you provide — name, phone, email, budget, preferred visit date, number of visitors and
        interests — along with the page you submitted from and campaign (UTM) parameters. If analytics are enabled, cookies from Google and
        Meta measure site usage and ad performance.
      </p>
      <h2>How we use it</h2>
      <p>
        Only to respond to your enquiry, arrange site visits and send information about {site.name} that you requested. We do not sell or
        rent your personal information.
      </p>
      <h2>Your choices</h2>
      <p>Ask us to update or delete your information, or to stop contacting you, at any time by writing to {site.contact.email}.</p>
      <h2>Contact</h2>
      <p>
        {site.legalName}, {fullAddress()}.
      </p>
    </LegalPage>
  )
}

export function Terms() {
  return (
    <LegalPage path="/terms" title="Terms of use">
      <h2>Website content</h2>
      <p>{site.legal.disclaimer}</p>
      <h2>No offer</h2>
      <p>
        Nothing on this website is an offer, invitation or contract for sale. All bookings are governed by the agreement of sale executed
        between the buyer and {site.legalName}.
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
    </LegalPage>
  )
}

export function NotFound() {
  return (
    <>
      <Seo path="/404" />
      <PageHero
        path="/404"
        eyebrow="404"
        title="We couldn’t find that page"
        intro="The page you’re looking for has moved or doesn’t exist."
      />
      <section className="section-pad">
        <div className="container-luxe flex justify-center">
          <Button to="/">Return Home</Button>
        </div>
      </section>
    </>
  )
}
