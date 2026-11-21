'use client'

import { useEffect, useRef, useState } from 'react'

const YT = 'https://www.youtube-nocookie.com'

/**
 * A YouTube film as a silent, endless background - only the film is ever seen: no title bar,
 * buttons, time bar, logo, "More videos", captions or end screen.
 *  • YouTube's privacy-enhanced player with its controls off, muted, sized to cover the box (cropped
 *    like a background picture) and unclickable, so YouTube never shows its hover UI.
 *  • The film's picture (`poster`) covers the player until it has really played a few seconds (the
 *    start-up title bar) and whenever it stops; it loops by jumping back just before the end.
 *  • The player is added only after the page has loaded, so it never delays the page; it pauses
 *    while it is out of sight (an HD film decoding off screen costs smoothness) and plays on return.
 *  • Reduced motion: just the picture.
 * Fills its positioned parent (absolute, inset 0); styles in genplan.css (ytb-*).
 */
export function YouTubeBackdrop({ id, title, poster, posterSrcSet, className = '' }) {
  const [live, setLive] = useState(false) // the player is in the page
  const [ready, setReady] = useState(false) // …and really playing: fade the picture out
  const wrapRef = useRef(null)
  const frameRef = useRef(null)
  const playingRef = useRef(false)
  const readyRef = useRef(false)
  const awayRef = useRef(false) // paused by us because it is out of sight
  const durationRef = useRef(0)
  const timers = useRef([])

  const send = (func, args = []) => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
  const markReady = (v) => {
    if (readyRef.current === v) return
    readyRef.current = v
    setReady(v)
  }

  // add the player once the page has loaded (never with reduced motion)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const go = () => setLive(true)
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => window.removeEventListener('load', go)
  }, [])

  // the player's own reports: playing, time, duration
  useEffect(() => {
    const noCaptions = () => {
      send('unloadModule', ['captions'])
      send('unloadModule', ['cc'])
    }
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
      if (info.playerState === 1) playingRef.current = true
      if (info.playerState === 2) {
        playingRef.current = false
        markReady(false)
      }
      // loop just before the end, so YouTube's end screen never shows
      const dur = durationRef.current
      if (info.playerState === 0 || (typeof t === 'number' && dur > 2 && t >= dur - 0.4)) {
        send('seekTo', [0, true])
        send('playVideo')
      }
      if (typeof t === 'number' && t >= 3.5 && playingRef.current) markReady(true)
    }
    window.addEventListener('message', onMessage)
    const pending = timers.current
    return () => {
      window.removeEventListener('message', onMessage)
      pending.forEach(clearTimeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send only reads the frame ref
  }, [])

  // smoothness: pause while out of sight, play again on return
  useEffect(() => {
    const el = wrapRef.current
    if (!live || !el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        if (awayRef.current) return
        awayRef.current = true
        send('pauseVideo')
        return
      }
      if (!awayRef.current) return
      awayRef.current = false
      send('playVideo')
    })
    io.observe(el)
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send only reads the frame ref
  }, [live])

  // player up: ask it for its reports (and captions off) a few times while it starts
  const onFrameLoad = () => {
    const listen = () => {
      frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'ytb', channel: 'widget' }), '*')
      send('unloadModule', ['captions'])
    }
    timers.current.forEach(clearTimeout)
    timers.current = [300, 1000, 2000, 3500, 6000].map((t) => setTimeout(listen, t))
  }

  const params = `autoplay=1&mute=1&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&cc_load_policy=0&enablejsapi=1&origin=${encodeURIComponent(typeof window === 'undefined' ? '' : window.location.origin)}`

  return (
    <div ref={wrapRef} className={`ytb ${className}`} data-ready={ready || undefined} aria-hidden="true">
      {live && (
        <iframe
          ref={frameRef}
          className="ytb-frame"
          src={`${YT}/embed/${id}?${params}`}
          title={title}
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          tabIndex={-1}
          onLoad={onFrameLoad}
        />
      )}
      <img src={poster} srcSet={posterSrcSet} sizes="100vw" alt="" className="ytb-poster" decoding="async" fetchPriority="high" />
    </div>
  )
}
