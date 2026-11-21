import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Play, Star } from 'lucide-react'
import { Media } from '../../ui/Media.jsx'
import { Modal } from '../../ui/Modal.jsx'
import { Reveal } from '../../ui/Reveal.jsx'
import { useInView } from '../../../hooks/useInView.js'
import { testimonials } from '../../../data/config.js'

const AUTOPLAY_MS = 8000

/**
 * Owner stories - a dark "stage" showing one story at a time.
 *  Left: an arched frame (video still + play, or a quote mark over the owner's city).
 *  Right: the quote, rating and owner; below, numbered city tabs with an auto-advance progress line.
 *  Auto-advance pauses on hover / focus / when off-screen / while the video is open, and is off
 *  entirely for reduced motion. All stories stay in the HTML (inactive ones are inert + hidden
 *  from assistive tech), so every quote is crawlable.
 */
export function Testimonials() {
  const items = testimonials.items
  const { googleReviews } = testimonials
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [video, setVideo] = useState(null)
  const [userNav, setUserNav] = useState(false) // announce changes only after the visitor navigates
  const [motionOk, setMotionOk] = useState(false)
  const [ref, inView] = useInView({ once: false, threshold: 0.35 })

  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const go = (i, byUser = true) => {
    setActive((i + items.length) % items.length)
    if (byUser) setUserNav(true)
  }
  const playing = motionOk && inView && !hovered && !video

  return (
    <section
      ref={ref}
      aria-labelledby="testimonials-title"
      className="grain section-pad relative overflow-hidden bg-forest-deep text-sand"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHovered(false)}
    >
      <div className="container-luxe relative z-10 grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
        {/* Arched media */}
        <Reveal variant="pop" className="relative mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[440px]">
          <span
            className="absolute inset-0 translate-x-4 -translate-y-4 rounded-t-full border border-gold/40 sm:translate-x-5 sm:-translate-y-5"
            aria-hidden="true"
          />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full bg-forest">
            {items.map((t, i) => (
              <div
                key={i}
                className="story-media absolute inset-0"
                data-active={i === active}
                aria-hidden={i !== active || undefined}
                inert={i !== active || undefined}
              >
                {t.type === 'video' && t.thumbnail ? (
                  <button
                    type="button"
                    onClick={() => setVideo(t)}
                    className="group absolute inset-0 block"
                    aria-label={`Play video story from ${t.name}, ${t.city}`}
                  >
                    <Media
                      src={t.thumbnail}
                      alt={`Video still of ${t.name} at their Mount Quintaa plot`}
                      tone="dusk"
                      showLabel={false}

                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1.4s] group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/10 to-transparent" />
                    <span className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-forest shadow-2xl transition-transform duration-500 group-hover:scale-110">
                      <span className="hero-ping absolute inset-0 rounded-full ring-2 ring-sand/60" aria-hidden="true" />
                      <Play className="ml-1 size-7 fill-current" aria-hidden="true" />
                    </span>
                    <span className="absolute inset-x-0 bottom-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-sand/85">
                      Watch their story
                    </span>
                  </button>
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-gradient-to-b from-forest-soft to-forest p-8 text-center">
                    <div>
                      <span className="display block text-[9rem] leading-[0.6] text-gold" aria-hidden="true">
                        “
                      </span>
                      <span className="mt-4 block text-xs font-semibold uppercase tracking-[0.24em] text-gold-light">Owner from</span>
                      <span className="display mt-1 block text-5xl text-sand">{t.city}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-gold px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-charcoal shadow-lg">
            {String(active + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </Reveal>

        {/* Story */}
        <div className="min-w-0">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-light">{testimonials.eyebrow}</p>
                <h2 id="testimonials-title" className="text-[2.4rem] leading-[1.06] sm:text-5xl lg:text-[3.4rem]">
                  {testimonials.title}
                </h2>
              </div>
              {googleReviews.enabled && <GoogleBadge g={googleReviews} />}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <ul className="mt-10 grid" aria-live={userNav ? 'polite' : 'off'} aria-label="Owner stories">
              {items.map((t, i) => (
                <li
                  key={i}
                  className="story-slide [grid-area:1/1]"
                  data-active={i === active}
                  aria-hidden={i !== active || undefined}
                  inert={i !== active || undefined}
                >
                  <Stars rating={t.rating} />
                  <blockquote className="display mt-5 text-[1.9rem] leading-[1.22] font-medium text-sand sm:text-[2.4rem] lg:text-[2.7rem]">
                    “{t.quote}”
                  </blockquote>
                  <div className="mt-8 flex items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full bg-gold/15 text-gold-light ring-1 ring-gold/40">
                      {t.photo ? (
                        <Media
                          src={t.photo}
                          alt={`${t.name}, Mount Quintaa plot owner from ${t.city}`}
                          showLabel={false}
                          className="h-full w-full"
                        />
                      ) : (
                        <span className="display text-xl" aria-hidden="true">
                          {t.city.charAt(0)}
                        </span>
                      )}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-sans text-base font-semibold text-sand">{t.name}</h3>
                      <p className="text-sm text-sand/65">
                        Plot owner, {t.city}
                        {t.type === 'video' && ', video story'}
                      </p>
                    </div>
                    {t.sample && (
                      <span
                        className="rounded-xl bg-white/10 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-sand/70"
                        title="Placeholder - replace with a real, consented testimonial"
                      >
                        Sample
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          {/* Controls */}
          <Reveal delay={200} className="mt-12 flex items-end gap-4 border-t border-sand/15 pt-6">
            <div className="no-scrollbar -mx-1 flex flex-1 gap-1 overflow-x-auto px-1" role="group" aria-label="Choose a story">
              {items.map((t, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === active || undefined}
                  aria-label={`Story ${i + 1} of ${items.length}: owner from ${t.city}`}
                  className={`group relative shrink-0 px-3 pt-1 pb-3 text-left transition-colors ${i === active ? 'text-sand' : 'text-sand/45 hover:text-sand/80'}`}
                >
                  <span className="block text-[0.65rem] font-bold tracking-[0.2em]">{String(i + 1).padStart(2, '0')}</span>
                  <span className="display block text-xl whitespace-nowrap">{t.city}</span>
                  <span className="absolute inset-x-3 bottom-0 h-[2px] overflow-hidden rounded-full bg-white/15" aria-hidden="true">
                    {i === active && (
                      <span
                        key={`${active}-${motionOk}`}
                        className={`block h-full bg-gold ${motionOk ? 'story-progress' : ''}`}
                        style={
                          motionOk
                            ? { animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: playing ? 'running' : 'paused' }
                            : undefined
                        }
                        onAnimationEnd={() => go(active + 1, false)}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex shrink-0 gap-2 pb-2">
              <ArrowButton onClick={() => go(active - 1)} label="Previous story">
                <ChevronLeft className="size-5" aria-hidden="true" />
              </ArrowButton>
              <ArrowButton onClick={() => go(active + 1)} label="Next story">
                <ChevronRight className="size-5" aria-hidden="true" />
              </ArrowButton>
            </div>
          </Reveal>
        </div>
      </div>

      <Modal
        open={!!video}
        onClose={() => setVideo(null)}
        title={video ? `Video testimonial from ${video.name}, ${video.city}` : ''}
        size="video"
      >
        {video && <VideoPlayer t={video} />}
      </Modal>
    </section>
  )
}

function VideoPlayer({ t }) {
  if (!t.videoUrl) {
    return (
      <div className="grid aspect-video place-items-center bg-forest p-8 text-center text-sand/80">
        <p>
          <strong className="display block text-3xl text-sand">Video placeholder</strong>
          Add a YouTube embed URL or MP4 path (and a .vtt captions file) to this testimonial in data/config.js.
        </p>
      </div>
    )
  }
  if (/\.(mp4|webm)$/i.test(t.videoUrl)) {
    return (
      <video src={t.videoUrl} controls autoPlay playsInline className="aspect-video w-full">
        {t.captions && <track kind="captions" src={t.captions} srcLang="en" label="English" default />}
      </video>
    )
  }
  // YouTube/Vimeo embeds: enable captions in the player (cc_load_policy) - upload captions on the platform.
  return (
    <iframe
      src={`${t.videoUrl}${t.videoUrl.includes('?') ? '&' : '?'}autoplay=1&rel=0&cc_load_policy=1`}
      title={`Video testimonial from ${t.name}`}
      allow="autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
      className="aspect-video w-full border-0"
    />
  )
}

function ArrowButton({ children, label, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="grid size-12 place-items-center rounded-full border border-sand/25 text-sand transition-all hover:border-gold hover:bg-gold hover:text-charcoal"
      {...props}
    >
      {children}
    </button>
  )
}

function Stars({ rating }) {
  return (
    <span className="flex gap-1 text-gold" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`size-4 ${i < rating ? 'fill-current' : 'opacity-30'}`} aria-hidden="true" />
      ))}
    </span>
  )
}

function GoogleBadge({ g }) {
  return (
    <a
      href={g.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-sand/15 bg-white/5 px-4 py-2.5 transition-colors hover:border-gold"
      aria-label={`Rated ${g.rating} out of 5 from ${g.count} Google reviews - opens Google`}
    >
      <GoogleG />
      <span>
        <span className="flex items-center gap-1.5">
          <span className="display text-xl">{g.rating}</span>
          <Stars rating={Math.round(g.rating)} />
        </span>
        <span className="flex items-center gap-1 text-xs text-sand/65">
          {g.count} Google reviews <ExternalLink className="size-3" aria-hidden="true" />
        </span>
      </span>
    </a>
  )
}

/** Google "G" mark for the reviews badge (decorative). */
function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-7 shrink-0" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  )
}
