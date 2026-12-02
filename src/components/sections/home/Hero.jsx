import { useEffect, useRef, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { Play, Volume2, VolumeX } from 'lucide-react'
import { GlowRing } from '../../ui/GlowRing.jsx'
import { PhoneText } from '../../ui/PhoneText.jsx'
import { hero } from '../../../data/config.js'

/**
 * HERO - light layout on plain white.
 *  • The page's only <h1> (centred - the LCP element, never hidden), the subtext and one action:
 *    "View on map" (glass, with the animated green border).
 *  • Below, centred: a laptop (drawn in CSS - no image) playing the estate films (`hero.films`), and
 *    under it a row of the other films - pick one and it plays in the laptop.
 *  • The same hero opens every farmland page (views/Pseo.jsx), with that page's own headline and line.
 */
export function Hero({ title = hero.h1, subtext = hero.subtext, subtextShort = hero.subtextShort }) {
  const films = hero.films || []
  const [active, setActive] = useState(0)
  const film = films[active]

  return (
    <section className="hq relative isolate overflow-hidden bg-white pt-28 pb-10 sm:pt-32 sm:pb-14 lg:pt-32 lg:pb-16" aria-labelledby="hero-title">
      <div className="container-luxe relative text-center font-hero">
        {/* Never hidden or moved: the H1 is the LCP element. */}
        <h1 id="hero-title" className="duo hq-title mx-auto max-w-4xl">
          <span className="duo-main block text-forest">{title}</span>
        </h1>
        <p className="hq-sub mx-auto mt-5 max-w-[calc(36rem*1.12)] font-sans text-[0.95rem] leading-7 text-stone">
          <PhoneText short={subtextShort}>{subtext}</PhoneText>
        </p>

        <div className="hq-ctas mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/view-plots"
            className="btn glass-btn glass-light inline-flex h-11 items-center rounded-full border border-transparent px-6 text-sm font-semibold active:scale-[0.98]"
          >
            <GlowRing />
            View on map
          </Link>
        </div>
      </div>

      {film && (
        <div className="container-luxe mt-10 lg:mt-12">
          <Laptop film={film} />
          {films.length > 1 && (
            <ul className="lp-list" aria-label="More films about Mount Quintaa">
              {films.map((f, k) => (
                <li key={f.id || f.mp4}>
                  <button
                    type="button"
                    className="lp-pick"
                    data-on={k === active || undefined}
                    aria-pressed={k === active}
                    aria-label={`Play: ${f.title}`}
                    onClick={() => setActive(k)}
                  >
                    <span className="lp-pick-img">
                      <img
                        src={thumbOf(f, 'mqdefault')}
                        alt=""
                        width="320"
                        height="180"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => f.id && !e.currentTarget.src.includes('/vi/') && (e.currentTarget.src = `https://i.ytimg.com/vi/${f.id}/mqdefault.jpg`)}
                      />
                      <span className="lp-pick-play" aria-hidden="true">
                        <Play className="size-3.5 translate-x-px" fill="currentColor" />
                      </span>
                    </span>
                    <span className="lp-pick-label">{f.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

/** A film's picture: its own `poster` if it has one, else YouTube's thumbnail. */
// YouTube's thumbnails, as WebP (YouTube publishes every thumbnail as WebP as well as JPG)
const thumbOf = (f, size) => f.poster || (f.id ? `https://i.ytimg.com/vi_webp/${f.id}/${size}.webp` : '')
// if a size is missing: the full-HD WebP → the standard WebP → the standard JPG (always there)
const nextPoster = (url, id) =>
  url.includes('/maxresdefault.webp') ? `https://i.ytimg.com/vi_webp/${id}/hqdefault.webp` : url.includes('vi_webp') ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null

const BASE = { w: 1920, h: 1080 } // the YouTube player's real size: YouTube streams HD to a player this big
const YT = 'https://www.youtube-nocookie.com'

/**
 * A laptop playing a film (16:9 screen - the film fits it exactly, nothing cropped).
 *  • Only the film is ever shown: YouTube's titles, buttons, time bar, "More videos", end screen and
 *    logo never appear.
 *    - A film with its own video file (`mp4` / `webm` in hero.films) plays in a plain <video>.
 *    - A film with only a YouTube `id` plays in YouTube's privacy-enhanced player with its controls
 *      off; it is covered by the film's picture whenever YouTube would show anything of its own:
 *      until it has played ~4 s (the start-up title bar), and whenever it pauses. It loops by jumping
 *      back just before the end (no end screen, no playlist arrows); captions are switched off
 *      whenever the player loads them. Laid out at full HD (1920 × 1080; 1280 × 720 on phones) and
 *      scaled to the screen, so YouTube streams HD.
 *  • The player is only added once the page has loaded and the laptop is near the screen, so it never
 *    slows the hero. It plays muted, on a loop; a small button turns the sound on / off. Picking
 *    another film starts it muted (browsers don't let a new player start with sound on its own).
 *  • If it can't start by itself (autoplay refused, a very slow connection) or it pauses, the picture
 *    shows with our play button - pressing it plays the same clean player.
 *  • Reduced motion: nothing plays by itself - the picture shows with a play button.
 */
function Laptop({ film }) {
  const native = Boolean(film.mp4 || film.webm)
  const key = film.id || film.mp4 || film.webm
  const [live, setLive] = useState(false) // the player is in the page
  const [ready, setReady] = useState(false) // …and really playing: fade the picture out
  const [muted, setMuted] = useState(true)
  const [calm, setCalm] = useState(false)
  const [poster, setPoster] = useState(thumbOf(film, 'maxresdefault'))
  const [base, setBase] = useState(BASE)
  const [stopped, setStopped] = useState(false) // not playing by itself: show our play button
  const playingRef = useRef(false)
  const readyRef = useRef(false)
  const stoppedRef = useRef(false)
  const awayRef = useRef(false) // scrolled out of sight: paused by us (not a real stop)
  const durationRef = useRef(0)
  // state changes only when the value really changes (YouTube reports several times a second)
  const markReady = (v) => {
    if (readyRef.current === v) return
    readyRef.current = v
    setReady(v)
  }
  const markStopped = (v) => {
    if (stoppedRef.current === v) return
    stoppedRef.current = v
    setStopped(v)
  }
  const timers = useRef([]) // the current player's start-up checks (cleared when the film changes)
  const wrapRef = useRef(null)
  const screenRef = useRef(null)
  const frameRef = useRef(null)
  const videoRef = useRef(null)

  const send = (func, args = []) => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
  const noCaptions = () => {
    send('unloadModule', ['captions'])
    send('unloadModule', ['cc'])
  }

  // a new film: back to its picture (and muted) until it is really playing
  useEffect(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    markReady(false)
    markStopped(false)
    setMuted(true)
    playingRef.current = false
    durationRef.current = 0
    setPoster(thumbOf(film, 'maxresdefault'))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed to the film
  }, [key])

  // the YouTube player's own reports
  useEffect(() => {
    const onMessage = (e) => {
      if (e.origin !== YT || e.source !== frameRef.current?.contentWindow) return
      let d
      try {
        d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      if (d?.event === 'onApiChange' || d?.event === 'apiInfoDelivery') noCaptions()
      const info = d?.info
      if (!info) return
      if (typeof info.duration === 'number' && info.duration > 0) durationRef.current = info.duration
      const t = info.currentTime
      if (info.playerState === 1) {
        if (!playingRef.current) noCaptions()
        playingRef.current = true
        markStopped(false)
      }
      // paused: cover YouTube's pause screen with the picture and our play button (just the picture
      // when it was us pausing it because it scrolled out of sight)
      if (info.playerState === 2) {
        playingRef.current = false
        markReady(false)
        if (!awayRef.current) markStopped(true)
      }
      // loop just before the end, so YouTube's end screen never shows
      const dur = durationRef.current
      if (info.playerState === 0 || (typeof t === 'number' && dur > 2 && t >= dur - 0.4)) {
        send('seekTo', [0, true])
        send('playVideo')
      }
      if (typeof t === 'number' && t >= 4 && playingRef.current) markReady(true)
    }
    window.addEventListener('message', onMessage)
    return () => {
      window.removeEventListener('message', onMessage)
      timers.current.forEach(clearTimeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send / noCaptions only read the frame ref
  }, [])

  // add the player once the page has loaded and the laptop is near the screen
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setCalm(reduce)
    if (reduce) return
    const el = wrapRef.current
    let io
    const go = () => {
      if (!el || !('IntersectionObserver' in window)) return setLive(true)
      io = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return
          setLive(true)
          io.disconnect()
        },
        { rootMargin: '300px 0px' }
      )
      io.observe(el)
    }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => {
      io?.disconnect()
      window.removeEventListener('load', go)
    }
  }, [])

  // YouTube only: lay the player out at full HD and scale it to fit the screen (smaller on phones)
  useEffect(() => {
    const el = screenRef.current
    if (!el || !('ResizeObserver' in window)) return
    const set = () => {
      const w = el.clientWidth
      if (!w) return
      const b = w < 640 ? { w: 1280, h: 720 } : BASE
      setBase((o) => (o.w === b.w ? o : b))
      el.style.setProperty('--lp-s', (w / b.w).toFixed(5))
    }
    set()
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Smoothness: pause the film while the laptop is out of sight (an HD film decoding in the
  // background takes processor and graphics time from scrolling on lighter laptops); play on return
  useEffect(() => {
    const el = wrapRef.current
    if (!live || !el || !('IntersectionObserver' in window)) return
    let check = 0
    const io = new IntersectionObserver(([e]) => {
      const v = videoRef.current
      if (!e.isIntersecting) {
        if (awayRef.current) return
        awayRef.current = true
        clearTimeout(check)
        if (native) v?.pause()
        else send('pauseVideo')
        return
      }
      if (!awayRef.current) return
      awayRef.current = false
      if (stoppedRef.current) return // it wasn't playing before either - leave our play button
      if (native) v?.play()?.catch(() => markStopped(true))
      else {
        send('playVideo')
        // still not going a few seconds later: offer our play button
        check = setTimeout(() => !playingRef.current && !awayRef.current && markStopped(true), 5000)
      }
    })
    io.observe(el)
    return () => {
      clearTimeout(check)
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send / markStopped only read refs
  }, [live, native, key])

  // the native film: start it muted (autoplay rules)
  useEffect(() => {
    const v = videoRef.current
    if (!native || !live || !v) return
    v.muted = true
    v.defaultMuted = true
    v.play()?.catch(() => markStopped(true))
  }, [native, live, key])

  const ytParams = `autoplay=1&mute=1&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&enablejsapi=1&origin=${encodeURIComponent(typeof window === 'undefined' ? '' : window.location.origin)}`

  const toggleSound = () => {
    if (native) {
      const v = videoRef.current
      if (!v) return
      v.muted = !muted
      if (!v.muted) v.play()?.catch(() => {})
    } else if (muted) {
      send('unMute')
      send('playVideo')
    } else send('mute')
    setMuted((m) => !m)
  }

  // YouTube player up: ask for its reports, captions off; if it isn't playing after a while, offer
  // our play button (it disappears by itself if the film starts after all)
  const onFrameLoad = () => {
    const listen = () => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'lp', channel: 'widget' }), '*')
    const tidy = () => {
      listen()
      noCaptions()
    }
    timers.current.forEach(clearTimeout)
    timers.current = [300, 1000, 2000, 3500, 6000, 9000].map((t) => setTimeout(tidy, t))
    timers.current.push(setTimeout(() => !playingRef.current && !awayRef.current && markStopped(true), 9000))
  }

  // our play button: the same clean player, never YouTube's controls
  const play = () => {
    markStopped(false)
    if (!live) return setLive(true) // reduced motion: load it now (it starts by itself)
    if (native) videoRef.current?.play()?.catch(() => markStopped(true))
    else send('playVideo')
  }

  return (
    <div ref={wrapRef} className="lp" data-ready={ready || undefined}>
      <div className="lp-lid">
        <div ref={screenRef} className="lp-screen">
          {live && native && (
            <video
              key={key}
              ref={videoRef}
              className="lp-native"
              poster={poster || undefined}
              muted
              loop
              playsInline
              preload="auto"
              aria-label={film.title}
              onPlaying={() => {
                playingRef.current = true
                markStopped(false)
                markReady(true)
              }}
              onPause={() => !awayRef.current && markStopped(true)}
            >
              {film.webm && <source src={film.webm} type="video/webm" />}
              {film.mp4 && <source src={film.mp4} type="video/mp4" />}
            </video>
          )}
          {live && !native && film.id && (
            <iframe
              key={key}
              ref={frameRef}
              className="lp-video"
              style={{ width: base.w, height: base.h }}
              src={`${YT}/embed/${film.id}?${ytParams}`}
              title={film.title}
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex={-1}
              onLoad={onFrameLoad}
            />
          )}
          {/* the film's picture: over the player until it really plays, and whenever it pauses */}
          {poster && (
            <img
              src={poster}
              alt=""
              className="lp-poster"
              decoding="async"
              onError={() => film.id && setPoster((p) => nextPoster(p, film.id) || p)}
            />
          )}
          {((calm && !live) || (stopped && !ready)) && (
            <button type="button" className="lp-play" onClick={play} aria-label={`Play: ${film.title}`}>
              <Play className="size-6 translate-x-0.5" fill="currentColor" aria-hidden="true" />
            </button>
          )}
          {live && (
            <button
              type="button"
              className="lp-sound"
              onClick={toggleSound}
              aria-pressed={!muted}
              aria-label={muted ? 'Turn the sound on' : 'Turn the sound off'}
            >
              {muted ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
      <div className="lp-base" aria-hidden="true">
        <span className="lp-notch" />
      </div>
    </div>
  )
}
