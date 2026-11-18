import { ArrowRight } from 'lucide-react'
import { Seo } from '../components/seo/Seo.jsx'
import { PageHero } from '../components/layout/PageHero.jsx'
import { Button } from '../components/ui/Button.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'

/**
 * Template for routed pages whose real content isn't ready yet. Replace the page's component
 * in src/pages/Pages.jsx when its design and copy are available.
 */
export default function PlaceholderPage({ path, eyebrow, title, intro, children }) {
  const { openLead } = useLeadModal()
  return (
    <>
      <Seo path={path} />
      <PageHero path={path} eyebrow={eyebrow} title={title} intro={intro} />
      <section className="section-pad">
        <div className="container-luxe">
          {children || (
            <div className="mx-auto max-w-xl rounded-xl border border-dashed border-forest/25 p-10 text-center">
              <h2 className="text-3xl text-forest">This page is being prepared</h2>
              <p className="mt-3 text-stone">In the meantime, the fastest way to experience Mount Quintaa is to visit in person.</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button icon={ArrowRight} onClick={() => openLead('visit')}>
                  Book a Site Visit
                </Button>
                <Button variant="outlineDark" to="/">
                  Back to Home
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
