'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { useSearchParams } from 'next/navigation'
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronRight, Clock, MessageCircle, Phone, Play } from 'lucide-react'
import { Lightbox } from '../components/gallery/Lightbox.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Reveal } from '../components/ui/Reveal.jsx'
import { SplitWords } from '../components/ui/Motion.jsx'
import { useLeadModal } from '../context/LeadModalContext.jsx'
import { albumPath, galleryPage as g, site } from '../data/config.js'
import { telUrl, whatsappUrl } from '../lib/links.js'
import { NotFound } from './Pages.jsx'

const albumBySlug = Object.fromEntries(g.albums.map((a) => [a.slug, a]))
const photosOf = (slug) => g.photos.filter((p) => p.album === slug)
const filmsOf = (slug) => g.films.items.filter((f) => f.album === slug)
const playable = (f) => !!(f.mp4 || f.youtube)
const toViewerPhotos = (list) => list.map((p) => ({ ...p, kind: 'photo', label: albumBySlug[p.album]?.title }))
const toViewerFilms = (list) =>
  list.filter(playable).map((f) => ({ ...f, kind: 'film', label: f.sample ? g.films.sampleLabel : g.films.title }))
const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`
const pad = (n) => String(n).padStart(2, '0')

/* ───────────────────────────── shared pieces ───────────────────────────── */

/** Small gold-ruled label. */
/** Eyebrow labels were removed site-wide on request. */
function Eyebrow() {
  return null
}

/** One masonry tile: the photo alone; a fine caption fades up on hover. */
function PhotoTile({ p, i, to, onOpen }) {
  const inner = (
    <>
      <img src={p.thumb} alt={p.alt} width={p.w} height={p.h} loading="lazy" decoding="async" className="gx-img block h-auto w-full" />
      <span className="gx-cap pointer-events-none absolute inset-x-0 bottom-0 p-4 text-sand sm:p-5">
        <span className="block text-[0.6rem] tracking-[0.2em] text-sand/70 uppercase">{albumBySlug[p.album]?.title}</span>
        <span className="mt-1 block text-sm">{p.caption}</span>
      </span>
    </>
  )
  const cls = 'gx-tile-in group relative block w-full overflow-hidden rounded-[1.1rem] bg-sand-dark text-left'
  return (
    <li className="gx-tile mb-3 break-inside-avoid sm:mb-4" style={{ '--i': Math.min(i, 9) }}>
      {to ? (
        <Link href={to} className={cls} aria-label={`${p.caption} - open in ${albumBySlug[p.album]?.title}`}>
          {inner}
        </Link>
      ) : (
        <button type="button" onClick={onOpen} className={cls} aria-label={`${p.caption} - view full-screen`}>
          {inner}
        </button>
      )}
    </li>
  )
}

/** Albums as an editorial index; on desktop the hovered album's cover floats beside the pointer. */
function AlbumIndex({ albums }) {
  const [hot, setHot] = useState(null)
  const ref = useRef(null)
  const move = (e) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--x', `${e.clientX - r.left}px`)
    el.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <div ref={ref} className="gx-index relative" onPointerMove={move} onPointerLeave={() => setHot(null)}>
      <ol className="border-t border-forest/15">
        {albums.map((a, i) => {
          const photos = photosOf(a.slug).length
          const films = filmsOf(a.slug).length
          return (
            <Reveal as="li" key={a.slug} delay={i * 90} className="border-b border-forest/15">
              <Link
                href={albumPath(a)}
                className="gx-row group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-4 py-6 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto_auto] lg:grid-cols-[3rem_minmax(0,1.1fr)_minmax(0,1fr)_auto_auto] lg:gap-8 lg:py-8"
                data-on={hot === i || undefined}
                onPointerEnter={() => setHot(i)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(null)}
              >
                <span className="gx-row-num font-display text-xs tabular-nums">{pad(i + 1)}</span>
                <span className="flex min-w-0 items-center gap-4">
                  <img
                    src={a.coverThumb || a.cover}
                    alt=""
                    width="96"
                    height="96"
                    loading="lazy"
                    decoding="async"
                    className="size-14 shrink-0 rounded-xl object-cover lg:hidden"
                  />
                  <span className="gx-row-title truncate font-display text-2xl font-light sm:text-3xl lg:text-[2.6rem]">{a.title}</span>
                </span>
                <span className="hidden max-w-sm text-sm leading-relaxed text-stone lg:block">{a.description}</span>
                <span className="hidden text-[0.66rem] tracking-[0.18em] whitespace-nowrap text-stone uppercase sm:block">
                  {count(photos, 'photo')}
                  {films > 0 && `, ${count(films, 'film')}`}
                </span>
                <span className="gx-go grid size-11 place-items-center rounded-full border border-forest/20 text-forest">
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          )
        })}
      </ol>
      {/* the floating cover (desktop, decorative) */}
      <div className="gx-preview pointer-events-none absolute hidden lg:block" data-on={hot != null || undefined} aria-hidden="true">
        {albums.map((a, i) => (
          <img
            key={a.slug}
            src={a.coverThumb || a.cover}
            alt=""
            loading="lazy"
            decoding="async"
            className="gx-preview-img"
            data-on={hot === i || undefined}
          />
        ))}
      </div>
    </div>
  )
}

/** Films: one featured film, the rest as a slim list beside it. */
function FilmsSection({ films, title = g.films.title, intro = g.films.intro, onPlay }) {
  const [pick, setPick] = useState(0)
  if (!films.length) return null
  const ready = films.filter(playable)
  const f = films[Math.min(pick, films.length - 1)]
  const play = (film) => playable(film) && onPlay(ready.indexOf(film))
  const tag = (film) => (!playable(film) ? g.films.comingSoon : film.sample ? g.films.sampleLabel : null)

  return (
    <section id="films" aria-labelledby="films-title" className="section-pad bg-forest-deep text-sand">
      <div className="container-luxe">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow light>{count(films.length, 'film')}</Eyebrow>
            <SplitWords as="h2" id="films-title" text={title} className="gx-h2 mt-4" />
          </div>
          <p className="max-w-md text-sm leading-relaxed text-sand/65">{intro}</p>
        </div>

        <div className={`mt-10 grid gap-6 lg:mt-14 ${films.length > 1 ? 'lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]' : ''}`}>
          {/* featured */}
          <Reveal>
            <button
              type="button"
              onClick={() => play(f)}
              disabled={!playable(f)}
              aria-label={playable(f) ? `Play film: ${f.title}` : `${f.title} - ${g.films.comingSoon}`}
              className="gx-feature group relative block aspect-video w-full overflow-hidden rounded-[1.4rem] text-left disabled:cursor-default"
            >
              <img
                key={f.poster}
                src={f.poster}
                alt={f.posterAlt || ''}
                loading="lazy"
                decoding="async"
                className="gx-feature-img absolute inset-0 size-full object-cover"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" aria-hidden="true" />
              {playable(f) && (
                <span className="gx-play absolute top-1/2 left-1/2 grid size-[4.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-sand/50 text-sand backdrop-blur-sm">
                  <Play className="size-5 translate-x-0.5 fill-current" aria-hidden="true" />
                </span>
              )}
              <span key={f.title} className="gx-feature-cap absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
                <span>
                  <span className="block text-[0.6rem] tracking-[0.2em] text-sand/65 uppercase">{albumBySlug[f.album]?.title}</span>
                  <span className="mt-2 block font-display text-2xl leading-tight font-light sm:text-3xl">{f.title}</span>
                </span>
                {tag(f) && (
                  <span className="shrink-0 rounded-full border border-sand/25 px-2.5 py-1 text-[0.56rem] tracking-[0.16em] text-sand/75 uppercase">
                    {tag(f)}
                  </span>
                )}
              </span>
            </button>
          </Reveal>

          {/* the rest */}
          {films.length > 1 && (
            <ol className="divide-y divide-sand/10 border-y border-sand/10">
              {films.map((film, i) => (
                <Reveal as="li" key={film.title} delay={i * 70}>
                  <button
                    type="button"
                    onClick={() => {
                      setPick(i)
                      play(film)
                    }}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setPick(i)}
                    className="gx-film-row group flex w-full items-center gap-4 py-3.5 text-left"
                    data-on={i === pick || undefined}
                    aria-label={playable(film) ? `Play film: ${film.title}` : `${film.title} - ${g.films.comingSoon}`}
                  >
                    <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-lg sm:w-28">
                      <img src={film.poster} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                      <span className="absolute inset-0 grid place-items-center bg-black/25">
                        {playable(film) ? (
                          <Play className="size-3.5 fill-current text-sand" aria-hidden="true" />
                        ) : (
                          <Clock className="size-3.5 text-sand" aria-hidden="true" />
                        )}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{film.title}</span>
                      <span className="mt-0.5 block text-xs text-sand/55">
                        {albumBySlug[film.album]?.title}
                        {tag(film) && ` - ${tag(film)}`}
                      </span>
                    </span>
                    <span className="gx-film-num font-display text-xs text-sand/40 tabular-nums">{pad(i + 1)}</span>
                  </button>
                </Reveal>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}

/** Closing band for the gallery: a slow filmstrip of photos, then one centred invitation. */
function GalleryCta() {
  const { openLead } = useLeadModal()
  // one photo from each album in turn, so the strip shows every kind
  const lists = g.albums.map((al) => photosOf(al.slug))
  const strip = []
  for (let k = 1; strip.length < 12 && k < 30; k++) for (const l of lists) if (l[k] && strip.length < 12) strip.push(l[k])
  return (
    <section
      aria-labelledby="gcta-title"
      className="gx-cta relative isolate overflow-hidden bg-forest-deep py-16 text-sand sm:py-20 lg:py-24"
    >
      <div className="gx-strip" aria-hidden="true">
        <div className="gx-strip-track">
          {[...strip, ...strip].map((p, k) => (
            <img key={p.src + '-' + k} src={p.thumb} alt="" loading="lazy" decoding="async" className="gx-strip-img" />
          ))}
        </div>
      </div>

      <div className="container-luxe mt-14 text-center sm:mt-16">
        <Reveal className="flex justify-center">
          <Eyebrow light>Open daily, {site.contact.hours.display.replace(/^Visits daily /, '')}</Eyebrow>
        </Reveal>
        <SplitWords
          as="h2"
          id="gcta-title"
          text="Photos only go so far. Come and walk the land."
          className="gx-cta-title mx-auto mt-6 max-w-4xl"
        />
        <Reveal as="p" delay={150} className="mx-auto mt-6 max-w-lg leading-relaxed text-sand/65">
          Pick a day and we’ll show you around - from the gate down to the lake. Ask us and we’ll arrange a free pickup.
        </Reveal>
        <Reveal delay={250} className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <button
            type="button"
            onClick={() => openLead('visit')}
            className="inline-flex h-12 items-center rounded-full bg-white px-6 text-[0.78rem] font-semibold tracking-[0.08em] text-forest-deep transition-colors hover:bg-gold-light"
          >
            Book a site visit
          </button>
          <a href={telUrl} className="inline-flex items-center gap-2 text-sm text-sand/75 transition-colors hover:text-sand">
            <Phone className="size-4" aria-hidden="true" /> {site.contact.phoneDisplay}
          </a>
          <a href={whatsappUrl()} className="inline-flex items-center gap-2 text-sm text-sand/75 transition-colors hover:text-sand">
            <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
          </a>
        </Reveal>
      </div>
    </section>
  )
}

/* ───────────────────────────── /gallery ───────────────────────────── */

/** Hero: title on the left; three columns of photos drifting up and down on the right. */
function GalleryHero() {
  // a mix from every album: take one photo from each album in turn, then deal them into three columns
  const lists = g.albums.map((al) => photosOf(al.slug))
  const mixed = []
  for (let k = 0; mixed.length < 15 && k < 30; k++) for (const l of lists) if (l[k] && mixed.length < 15) mixed.push(l[k])
  const cols = [0, 1, 2].map((c) => mixed.filter((_, i) => i % 3 === c))
  return (
    // below-nav: starts under the navbar, never behind it; on laptops the card fills the rest of the screen
    <section aria-labelledby="gallery-title" className="gx-hero below-nav relative isolate overflow-hidden bg-forest-deep text-sand">
      <span className="gx-hero-glow absolute -z-10" aria-hidden="true" />
      <div className="container-luxe grid min-h-[34rem] items-center gap-12 pt-14 pb-14 lg:min-h-[max(34rem,calc(100svh-8rem))] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:pt-0 lg:pb-0">
        <div className="relative z-10">
          <h1 id="gallery-title" className="gx-title mt-5">
            {g.title}
          </h1>
          <p className="gx-in mt-6 max-w-md leading-relaxed text-sand/70" style={{ '--d': '0.3s' }}>
            {g.intro}
          </p>
          <div
            className="gx-in mt-9 flex flex-wrap items-center justify-between gap-6 border-t border-sand/15 pt-5 lg:max-w-md"
            style={{ '--d': '0.45s' }}
          >
            <p className="text-[0.66rem] tracking-[0.22em] text-sand/60 uppercase">
              {count(g.albums.length, 'album')}, {count(g.photos.length, 'photo')}, {count(g.films.items.length, 'film')}
            </p>
            <a href="#albums" className="group inline-flex items-center gap-3 text-sm text-sand">
              Browse the albums
              <span className="grid size-10 place-items-center rounded-full border border-sand/35 transition-colors duration-500 group-hover:border-sand group-hover:bg-white group-hover:text-forest-deep">
                <ArrowDown className="size-4" aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>

        {/* drifting photo columns (decorative) */}
        <div className="gx-cols relative h-[22rem] sm:h-[28rem] lg:h-[max(34rem,calc(100svh-8rem))]" aria-hidden="true">
          {cols.map((col, c) => (
            <div key={c} className={`gx-col gx-col-${c}`}>
              <div className="gx-col-track">
                {[...col, ...col].map((p, k) => (
                  <img
                    key={`${p.src}-${k}`}
                    src={p.thumb}
                    alt=""
                    width={p.w}
                    height={p.h}
                    loading={k < 3 ? 'eager' : 'lazy'}
                    fetchPriority="low"
                    decoding="async"
                    className="gx-col-img"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Album filter as quiet text tabs with a sliding underline. */
function Tabs({ items, value, onChange }) {
  const ref = useRef(null)
  const [bar, setBar] = useState(null)
  useEffect(() => {
    const el = ref.current?.querySelector(`[data-v="${value}"]`)
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth })
  }, [value])
  return (
    <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div ref={ref} role="group" aria-label="Filter photos by album" className="relative flex w-max gap-7 border-b border-forest/12">
        {items.map((c) => (
          <button
            key={c.slug}
            type="button"
            data-v={c.slug}
            aria-pressed={value === c.slug}
            onClick={() => onChange(c.slug)}
            className={`pb-3 text-sm whitespace-nowrap transition-colors duration-300 ${value === c.slug ? 'text-forest' : 'text-stone hover:text-forest'}`}
          >
            {c.title} <span className="ml-1 text-xs text-stone/70 tabular-nums">{c.n}</span>
          </button>
        ))}
        {bar && <span className="gx-tab-bar absolute -bottom-px h-px bg-forest" style={bar} aria-hidden="true" />}
      </div>
    </div>
  )
}

export function Gallery() {
  const [cat, setCat] = useState('all')
  const [film, setFilm] = useState(null)
  const filters = [{ slug: 'all', title: 'All', n: g.photos.length }, ...g.albums.map((a) => ({ ...a, n: photosOf(a.slug).length }))]
  const photos = useMemo(() => (cat === 'all' ? g.photos : photosOf(cat)), [cat])
  const viewerFilms = useMemo(() => toViewerFilms(g.films.items), [])

  return (
    <>
      <GalleryHero />

      <section id="albums" aria-labelledby="albums-title" className="section-pad scroll-mt-20 bg-white">
        <div className="container-luxe">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>{count(g.albums.length, 'album')}</Eyebrow>
              <SplitWords as="h2" id="albums-title" text="Start with an album" className="gx-h2 mt-4 text-forest" />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-stone">
              Each album has its own page, with every photo full-screen and its films.
            </p>
          </div>
          <div className="mt-10 lg:mt-14">
            <AlbumIndex albums={g.albums} />
          </div>
        </div>
      </section>

      <section aria-labelledby="photos-title" className="section-pad bg-white">
        <div className="container-luxe">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>Tap a photo to open its album</Eyebrow>
              <SplitWords as="h2" id="photos-title" text={g.photosTitle} className="gx-h2 mt-4 text-forest" />
            </div>
            <Tabs items={filters} value={cat} onChange={setCat} />
          </div>
          <p className="mt-6 max-w-2xl text-xs leading-relaxed text-stone">{g.note}</p>
          <ul key={cat} className="mt-8 columns-2 gap-3 sm:gap-4 lg:mt-10 lg:columns-3">
            {photos.map((p, i) => (
              <PhotoTile key={p.src} p={p} i={i} to={`${albumPath(albumBySlug[p.album])}?photo=${photosOf(p.album).indexOf(p) + 1}`} />
            ))}
          </ul>
        </div>
      </section>

      <FilmsSection films={g.films.items} onPlay={setFilm} />
      <GalleryCta />
      <Lightbox items={viewerFilms} index={film} onIndex={setFilm} onClose={() => setFilm(null)} />
    </>
  )
}

/* ───────────────────────────── /gallery/:album ───────────────────────────── */

/**
 * Arriving from a photo on /gallery (?photo=N) opens that photo straight away.
 * Lives in its own <Suspense> so reading the query string never stops the rest of the album page
 * from being prerendered to static HTML.
 */
function OpenPhotoFromQuery({ count, onOpen }) {
  const want = Number(useSearchParams().get('photo'))
  useEffect(() => {
    if (want >= 1 && want <= count) onOpen(want - 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onOpen is a fresh closure each render
  }, [want, count])
  return null
}

export function GalleryAlbum({ slug }) {
  const album = albumBySlug[slug]
  const [view, setView] = useState(null) // { set: 'photos' | 'films', i }

  const photos = useMemo(() => (album ? photosOf(album.slug) : []), [album])
  const films = useMemo(() => (album ? filmsOf(album.slug) : []), [album])
  const viewerPhotos = useMemo(() => toViewerPhotos(photos), [photos])
  const viewerFilms = useMemo(() => toViewerFilms(films), [films])

  if (!album) return <NotFound />
  const others = g.albums.filter((a) => a.slug !== album.slug)
  const close = () => {
    setView(null)
    // drop ?photo=N without a navigation or scroll jump (Next.js keeps useSearchParams in sync)
    if (new URLSearchParams(window.location.search).has('photo')) window.history.replaceState(null, '', window.location.pathname)
  }

  return (
    <>
      <Suspense fallback={null}>
        <OpenPhotoFromQuery count={photos.length} onOpen={(i) => setView({ set: 'photos', i })} />
      </Suspense>

      {/* album hero - the cover, full-bleed */}
      <section className="gl-album-hero below-nav relative isolate flex min-h-[70svh] items-end overflow-hidden bg-forest text-sand lg:min-h-[max(34rem,calc(100svh-8rem))]">
        <picture>
          {album.coverMobile && <source media="(max-width: 640px)" srcSet={album.coverMobile} />}
          <img
            src={album.cover}
            alt={album.coverAlt}
            fetchPriority="high"
            decoding="async"
            className="gl-hero-img absolute inset-0 -z-10 size-full object-cover"
          />
        </picture>
        <span
          className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(10,10,9,0.55)_0%,rgba(10,10,9,0.1)_35%,rgba(10,10,9,0.35)_65%,rgba(8,8,7,0.88)_100%)]"
          aria-hidden="true"
        />
        <div className="container-luxe relative w-full pt-16 pb-12 lg:pb-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="mt-4 font-display text-5xl leading-[1.02] font-light tracking-[-0.03em] sm:text-6xl lg:text-[5.5rem]">
                {album.title}
              </h1>
              <p className="gl-hero-in mt-5 max-w-xl text-lg leading-relaxed text-sand/85" style={{ '--d': '0.3s' }}>
                {album.description}
              </p>
            </div>
            <div className="gl-hero-in flex flex-wrap gap-3" style={{ '--d': '0.45s' }}>
              {viewerFilms.length > 0 && (
                <Button variant="light" onClick={() => setView({ set: 'films', i: 0 })}>
                  Play the film
                </Button>
              )}
              <Button variant="outlineLight" onClick={() => setView({ set: 'photos', i: 0 })}>
                View photos
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="photos-title" className="section-pad bg-white">
        <div className="container-luxe">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>{count(photos.length, 'photo')} - tap to view full-screen</Eyebrow>
              <SplitWords as="h2" id="photos-title" text="Photographs" className="gx-h2 mt-4 text-forest" />
            </div>
            <Link href="/gallery" className="inline-flex items-center gap-2 py-2 text-sm text-forest hover:text-gold-dark">
              <ArrowLeft className="size-4" aria-hidden="true" /> All albums
            </Link>
          </div>
          <p className="mt-6 max-w-2xl text-xs leading-relaxed text-stone">{g.note}</p>
          <ul className="mt-8 columns-2 gap-3 sm:gap-4 lg:mt-10 lg:columns-3">
            {photos.map((p, i) => (
              <PhotoTile key={p.src} p={p} i={i} onOpen={() => setView({ set: 'photos', i })} />
            ))}
          </ul>
        </div>
      </section>

      <FilmsSection films={films} title={`${album.title} on film`} onPlay={(i) => setView({ set: 'films', i })} />

      <section aria-labelledby="more-title" className="section-pad bg-white">
        <div className="container-luxe">
          <Eyebrow>Keep looking</Eyebrow>
          <SplitWords as="h2" id="more-title" text="More albums" className="gx-h2 mt-4 text-forest" />
          <div className="mt-10 lg:mt-12">
            <AlbumIndex albums={others} />
          </div>
        </div>
      </section>

      <GalleryCta />

      <Lightbox
        items={view?.set === 'films' ? viewerFilms : viewerPhotos}
        index={view?.i ?? null}
        onIndex={(i) => setView((v) => ({ ...v, i }))}
        onClose={close}
        note={g.note}
      />
    </>
  )
}
