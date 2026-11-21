import { useState } from 'react'
import { CalendarDays, Play, View } from 'lucide-react'
import { Media } from './Media.jsx'
import { Button } from './Button.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { virtualTour } from '../../data/config.js'

/**
 * 360° virtual-tour slot (Matterport / Kuula / Google Street View / YouTube 360).
 * Lazy: shows a thumbnail + "Start Tour" and only loads the heavy iframe on click.
 * If no `virtualTour.embedUrl` is configured, shows a "Coming soon - book a site visit" fallback.
 *   <VirtualTour />            <VirtualTour autoStart />   (used inside the hero's tour modal)
 */
export function VirtualTour({ autoStart = false, className = '' }) {
  const [started, setStarted] = useState(autoStart)
  const { openLead } = useLeadModal()
  const { embedUrl } = virtualTour

  if (!embedUrl) {
    return (
      <div
        className={`relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-forest text-center text-sand ${className}`}
      >
        <div className="relative z-10 max-w-md px-6">
          <View className="mx-auto mb-4 size-10 text-gold-light" strokeWidth={1.25} aria-hidden="true" />
          <p className="display text-3xl sm:text-4xl">{virtualTour.fallbackTitle}</p>
          <p className="mt-3 text-sm leading-relaxed text-sand/80 sm:text-base">{virtualTour.fallbackText}</p>
          <Button className="mt-6" iconLeft={CalendarDays} onClick={() => openLead('visit')}>
            Book a Site Visit
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative aspect-video overflow-hidden rounded-xl bg-forest ${className}`}>
      {started ? (
        <iframe
          src={embedUrl}
          title="360° virtual tour of the Mount Quintaa farm plots"
          className="absolute inset-0 h-full w-full border-0"
          allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button type="button" onClick={() => setStarted(true)} className="group absolute inset-0 h-full w-full">
          <Media src={virtualTour.thumbnail} alt={virtualTour.thumbnailAlt} label="360° panorama thumbnail" className="h-full w-full" />
          <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/35" aria-hidden="true" />
          <span className="absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2.5 rounded-xl bg-gold px-6 py-3.5 font-semibold text-charcoal shadow-xl">
            <Play className="size-4 fill-current" aria-hidden="true" /> {virtualTour.startLabel}
          </span>
        </button>
      )}
    </div>
  )
}
