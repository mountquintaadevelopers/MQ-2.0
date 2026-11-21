'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { Check, CircleCheck, Download } from 'lucide-react'
import { Modal } from '../components/ui/Modal.jsx'
import { Button } from '../components/ui/Button.jsx'
import { LeadForm, SHORT_FIELDS, VISIT_FIELDS } from '../components/forms/LeadForm.jsx'
import { VirtualTour } from '../components/ui/VirtualTour.jsx'
import { site, cta, plotStatuses, pricing } from '../data/config.js'
import { formatINR, formatSqft } from '../lib/format.js'
import { telUrl, triggerDownload } from '../lib/links.js'
import { getVisitRequest } from '../lib/visitRequest.js'

/**
 * One app-wide modal for every lead action and the 360° tour:
 *   const { openLead } = useLeadModal()
 *   openLead('visit')              → site-visit form (name, phone, city)
 *   openLead('consultation')       → free consultation (call-back) form
 *   openLead('brochure')           → LeadForm (incl. budget) → brochure PDF download
 *   openLead('priceSheet')         → LeadForm (incl. budget) → price-sheet PDF download
 *   openLead('plot', { plot })     → enquiry with the plot number prefilled
 *   openLead('tour')               → 360° virtual tour player
 *   openLead('exitIntent')         → soft "take the brochure" prompt (on a timer - layout/ExitIntent.jsx)
 */
const LeadModalContext = createContext({ openLead: () => {}, closeLead: () => {}, isOpen: false })

const config = {
  visit: {
    title: 'Book a Site Visit',
    description: 'Walk the land and meet the developers. Leave your details - we’ll call to fix a time.',
    submitLabel: 'Submit',
    formType: 'siteVisit',
    fields: VISIT_FIELDS,
  },
  consultation: {
    title: 'Book a Free Consultation',
    description: 'Ask us anything about the plots, pricing, approvals or how buying works. Leave your number and our team will call you back.',
    submitLabel: 'Book My Free Consultation',
    formType: 'consultation',
    fields: [...SHORT_FIELDS, 'interest'],
  },
  brochure: {
    title: 'Download the Brochure',
    description: 'Master plan, amenities and pricing in one PDF. Your download starts as soon as you submit.',
    submitLabel: 'Download Brochure',
    formType: 'brochure',
    fields: SHORT_FIELDS,
    download: () => site.downloads.brochure,
  },
  priceSheet: {
    title: 'Get the Price Sheet',
    description: 'Plot-wise sizes and prices for Phase 1 with every charge itemised.',
    submitLabel: 'Get the Price Sheet',
    formType: 'priceSheet',
    fields: SHORT_FIELDS,
    download: () => site.downloads.priceSheet,
  },
  plot: {
    title: 'Reserve This Plot',
    description:
      'Share your details - we’ll call to confirm availability and walk you through the ₹50,000 reservation, legal procedure and payment.',
    submitLabel: 'Request Reservation',
    formType: 'plotEnquiry',
    fields: [...SHORT_FIELDS, 'plot'],
  },
  exitIntent: {
    title: 'Before You Go - Take the Brochure',
    description: 'Everything about Mount Quintaa in one PDF, to read at your own pace.',
    submitLabel: 'Send Me the Brochure',
    formType: 'exitIntentBrochure',
    fields: SHORT_FIELDS,
    // two fields per row from tablet width, so the popup fits the screen without scrolling
    layout: 'grid',
    download: () => site.downloads.brochure,
  },
}

export function LeadModalProvider({ children }) {
  const [state, setState] = useState(null) // { type, plot? } | null
  // a site visit already requested from this browser: { name } - the visit card then shows the thank-you
  const [visitDone, setVisitDone] = useState(null)
  const openLead = useCallback((type, opts = {}) => {
    if (type === 'visit') setVisitDone(getVisitRequest())
    setState({ type, ...opts })
  }, [])
  const closeLead = useCallback(() => setState(null), [])
  const value = useMemo(() => ({ openLead, closeLead, isOpen: !!state }), [openLead, closeLead, state])

  const type = state?.type
  const cfg = type && config[type]
  const plot = state?.plot
  const thanks = type === 'visit' && visitDone

  return (
    <LeadModalContext.Provider value={value}>
      {children}

      {/* 360° tour */}
      <Modal open={type === 'tour'} onClose={closeLead} title="360° virtual tour of Mount Quintaa" size="video">
        <VirtualTour autoStart className="rounded-none" />
      </Modal>

      {/* Lead forms */}
      <Modal
        open={!!cfg}
        onClose={closeLead}
        title={thanks ? `Thank you${visitDone.name ? `, ${visitDone.name}` : ''}` : cfg && (type === 'plot' && plot ? `Reserve Plot ${plot.id}` : cfg.title)}
        description={thanks ? 'Your visit request is with us. Our team will call you shortly to fix a time.' : cfg?.description}
        {...(type === 'visit' ? { variant: 'card', size: 'card', icon: thanks ? Check : undefined } : {})}
      >
        {thanks ? (
          <VisitThanks onClose={closeLead} />
        ) : cfg && (
          <>
            {type === 'plot' && plot && <PlotSummary plot={plot} />}
            <LeadForm
              key={`${type}-${plot?.id || ''}`} // fresh form each time the modal opens
              formType={cfg.formType}
              fields={cfg.fields}
              submitLabel={cfg.submitLabel}
              initial={plot ? { plot: `Plot ${plot.id}` } : {}}
              layout={cfg.layout || (type === 'visit' ? 'pair' : 'stack')}
              {...(type === 'visit' ? { submitVariant: 'olive' } : {})}
              onSuccess={(v) => {
                if (cfg.download) triggerDownload(cfg.download())
                // the visit card turns into the thank-you (and stays so for this browser)
                if (type === 'visit') setVisitDone(getVisitRequest() || { name: v.name.trim().split(/\s+/)[0] })
              }}
              success={cfg.download ? <DownloadSuccess download={cfg.download()} onClose={closeLead} /> : undefined}
            />
          </>
        )}
      </Modal>
    </LeadModalContext.Provider>
  )
}

/** The site visit, once requested: one clear action, and a way to correct details by phone. */
function VisitThanks({ onClose }) {
  return (
    <div className="lf mf-done" role="status">
      <Button variant="olive" size="lg" className="lf-submit w-full" onClick={onClose}>
        Done
      </Button>
      <p className="mf-done-note">
        Need to change something? Call <a href={telUrl}>{site.contact.phoneDisplay}</a>
      </p>
    </div>
  )
}

function PlotSummary({ plot }) {
  return (
    <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-forest/10 bg-forest/10 text-sm">
      {[
        ['Plot size', formatSqft(plot.size)],
        ['Status', plotStatuses[plot.status].label],
        ['Location', plot.features?.join(', ') || 'Phase 1'],
        ['To reserve', `${formatINR(pricing.reservation.advance)} advance`],
      ].map(([k, v]) => (
        <div key={k} className="bg-[#faf8f4] px-3 py-2.5">
          <dt className="text-xs text-stone">{k}</dt>
          <dd className="mt-0.5 font-semibold text-forest">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function DownloadSuccess({ download, onClose }) {
  return (
    <div className="animate-pop-in py-4 text-center" role="status">
      <CircleCheck className="mx-auto mb-4 size-12 text-gold-dark" strokeWidth={1.25} aria-hidden="true" />
      <p className="display text-3xl text-forest">Thank you.</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone">Your download should begin automatically.</p>
      <div className="mt-6 flex flex-col items-center gap-3">
        <a
          href={download.href}
          download={download.filename}
          className="inline-flex items-center gap-2 text-sm font-semibold text-gold-dark underline underline-offset-4"
        >
          <Download className="size-4" aria-hidden="true" /> Download again
        </a>
        <button type="button" onClick={onClose} className="text-sm font-semibold text-forest/70 hover:text-forest">
          Close
        </button>
      </div>
    </div>
  )
}

export const useLeadModal = () => useContext(LeadModalContext)
