import { useState } from 'react'
import { MapPin, MousePointerClick } from 'lucide-react'
import { site } from '../../data/config.js'
import { mapEmbedUrl } from '../../lib/links.js'

/**
 * Click-to-load map facade. Google Maps' iframe costs ~1 MB of JS, so the page first shows a
 * lightweight branded facade (illustrated terrain + custom gold "MQ" marker). The real map
 * loads only when the visitor asks for it - a big win for mobile Lighthouse scores.
 *
 *   <MapEmbed className="h-[420px]" label="Load interactive map" />
 */
export function MapEmbed({ className = '', label = 'Load interactive map', zoom = site.map.zoom, compact = false }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`relative overflow-hidden rounded-xl bg-[#e4dccb] ${className}`}>
      {loaded ? (
        <iframe
          title={`Map showing ${site.name} near Veppanapalli, Krishnagiri`}
          src={mapEmbedUrl(zoom)}
          className="h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="group absolute inset-0 h-full w-full text-left"
          aria-label={`${label}: ${site.name}, Veppanapalli, Krishnagiri`}
        >
          {/* Illustrated terrain facade */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="600" height="400" fill="#e9e1d0" />
            <g fill="none" stroke="#cfc3a8" strokeWidth="1">
              {Array.from({ length: 9 }).map((_, i) => (
                <path
                  key={i}
                  d={`M-20 ${40 + i * 45} C 120 ${10 + i * 44}, 260 ${90 + i * 40}, 380 ${45 + i * 43} S 560 ${25 + i * 46}, 640 ${60 + i * 44}`}
                />
              ))}
            </g>
            <path d="M0 260 C 140 250 220 205 300 200 S 470 150 600 140" stroke="#f7f2e7" strokeWidth="14" fill="none" />
            <path
              d="M0 260 C 140 250 220 205 300 200 S 470 150 600 140"
              stroke="#d9c48f"
              strokeWidth="2"
              fill="none"
              strokeDasharray="10 8"
            />
            <text x="520" y="128" fill="#426001" fontSize="13" fontFamily="Poppins, sans-serif" fontWeight="600">
              To Krishnagiri
            </text>
            <path d="M380 40 Q 430 60 470 30 T 590 50 L 600 0 L 360 0 Z" fill="#a9bf9b" opacity="0.8" />
          </svg>
          {/* Custom marker */}
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
            <svg width="44" height="56" viewBox="0 0 48 60" aria-hidden="true">
              <path d="M24 58C24 58 4 36 4 22a20 20 0 0 1 40 0c0 14-20 36-20 36z" fill="#1d1e1c" stroke="#a8c45c" strokeWidth="2.5" />
              <circle cx="24" cy="22" r="9" fill="#a8c45c" />
              <text x="24" y="26" textAnchor="middle" fontFamily="Georgia,serif" fontSize="10" fontWeight="700" fill="#1d1e1c">
                MQ
              </text>
            </svg>
          </span>
          {!compact && (
            <span className="absolute left-3 top-3 flex items-center gap-2 rounded-xl bg-forest px-3 py-2 text-xs text-sand shadow-lg">
              <MapPin className="size-4 text-gold-light" aria-hidden="true" />
              <span>
                <strong className="block font-semibold">{site.name}</strong>
                Veppanapalli, Krishnagiri
              </span>
            </span>
          )}
          <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-xl bg-white/95 px-3.5 py-2 text-sm font-semibold text-forest shadow-md transition-colors group-hover:bg-gold group-hover:text-charcoal">
            <MousePointerClick className="size-4" aria-hidden="true" /> {label}
          </span>
        </button>
      )}
    </div>
  )
}
