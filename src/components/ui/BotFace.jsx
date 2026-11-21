'use client'

import { useEffect, useId, useRef } from 'react'

/**
 * The chat assistant - a little blue robot in a pink circle. It is the chat icon everywhere: the launcher on
 * laptops, the phone dock's Chat tile and the chat's welcome show all of it, standing; the avatar beside each
 * answer shows its head, peeking up from the bottom of the circle.
 *
 *   <BotFace full />                   the whole robot (head, body, arms, legs) - without `full`, the head
 *   <BotFace full live />              its eyes follow the pointer anywhere on the page (on phones, the last
 *                                      tap), the head turning a little with them, and it blinks now and then
 *   <BotFace full live jumpy />        ...and when the visitor goes quiet - no pointer movement, click, key or
 *                                      scroll for 5 s - it jumps, arms out, then again every 8 s until they move
 *   entrance="arrive" | "hop"          drops in as it first shows (the launcher, the dock), or hops and waves
 *                                      hello (the chat's welcome)
 *   look={[x, y]}                      a fixed glance (x ±7.5, y ±4.5) - the "thinking" avatar looks up
 *
 * Drawn in SVG, so it is sharp at any size. Every movement is a transform on a group, eased by CSS: the
 * script only sets two numbers (--ex, --ey) when the pointer moves, at most once a frame, and the jump and
 * the blink are classes switched on for a moment - nothing runs on a loop. One set of page listeners serves
 * every robot on the page. No jumps, hops or waves with reduced motion. Styles: chat.css (mqb-*).
 */

const QUIET_MS = 5000 // no pointer movement, click, key or scroll for this long, and a jumpy robot jumps
const AGAIN_MS = 8000 // then again this often while the visitor stays quiet
const JUMP_MS = 1150 // a little longer than the jump (chat.css, mqb-jump)

const bots = new Set()
let pointer = null
let lastActive = 0
let raf = 0
let ticker = 0

const shown = (el) => !document.hidden && el.getClientRects().length > 0

const setLook = (el, x, y) => {
  el.style.setProperty('--ex', x)
  el.style.setProperty('--ey', y)
}

/* look toward the pointer - the further away it is, the further the eyes turn (an easing, never past the visor) */
function aim(b) {
  if (!pointer || b.el.classList.contains('is-jump') || !shown(b.el)) return
  const r = b.el.getBoundingClientRect()
  const dx = pointer.x - (r.left + r.width / 2)
  const dy = pointer.y - (r.top + r.height * b.eyeY)
  const d = Math.hypot(dx, dy)
  const k = d > 1 ? (1 - Math.exp(-d / 150)) / d : 0
  setLook(b.el, (dx * k * 7.5).toFixed(2), (dy * k * 4.5).toFixed(2))
}

const frame = () => {
  raf = 0
  bots.forEach(aim)
}
const onPointer = (e) => {
  pointer = { x: e.clientX, y: e.clientY }
  lastActive = performance.now()
  if (!raf) raf = requestAnimationFrame(frame)
}
const onActive = () => {
  lastActive = performance.now()
}
// the mouse left the window: look back at the visitor
const onLeave = (e) => {
  if (e.pointerType !== 'mouse') return
  pointer = null
  bots.forEach((b) => setLook(b.el, 0, 0))
}

/* a class on for a moment: the jump, a blink */
function flash(b, cls, ms) {
  if (!b.alive) return
  clearTimeout(b.off[cls])
  b.el.classList.add(cls)
  b.off[cls] = setTimeout(() => b.el.classList.remove(cls), ms)
}

/* once a second: has the visitor gone quiet? Then the jumpy robots jump - looking straight at them */
function tick() {
  const now = performance.now()
  if (now - lastActive < QUIET_MS) return
  bots.forEach((b) => {
    if (!b.jumpy || now - b.jumped < AGAIN_MS || !shown(b.el)) return
    b.jumped = now
    setLook(b.el, 0, 0)
    flash(b, 'is-jump', JUMP_MS)
  })
}

/* a blink every few seconds (now and then a double one) - skipped while it can't be seen */
function blinkLater(b) {
  b.blinkT = setTimeout(
    () => {
      if (shown(b.el) && !b.el.classList.contains('is-jump')) {
        flash(b, 'is-blink', 150)
        if (Math.random() < 0.25) b.off.twice = setTimeout(() => flash(b, 'is-blink', 150), 330)
      }
      blinkLater(b)
    },
    2600 + Math.random() * 4200
  )
}

const ACTIVITY = ['keydown', 'wheel', 'touchstart']

function watch(el, { jumpy, eyeY }) {
  const b = { el, jumpy, eyeY, jumped: -Infinity, alive: true, off: {}, blinkT: 0 }
  if (!bots.size) {
    lastActive = performance.now()
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    ACTIVITY.forEach((t) => window.addEventListener(t, onActive, { passive: true }))
    window.addEventListener('scroll', onActive, { passive: true, capture: true }) // the page or any panel
    document.documentElement.addEventListener('pointerleave', onLeave)
    ticker = setInterval(tick, 1000)
  }
  bots.add(b)
  if (pointer) aim(b)
  blinkLater(b)
  return () => {
    b.alive = false
    clearTimeout(b.blinkT)
    Object.values(b.off).forEach(clearTimeout)
    el.classList.remove('is-jump', 'is-blink')
    bots.delete(b)
    if (bots.size) return
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('pointerdown', onPointer)
    ACTIVITY.forEach((t) => window.removeEventListener(t, onActive))
    window.removeEventListener('scroll', onActive, { capture: true })
    document.documentElement.removeEventListener('pointerleave', onLeave)
    clearInterval(ticker)
    cancelAnimationFrame(raf)
    raf = 0
  }
}

export function BotFace({ full = false, live = false, jumpy = false, entrance, look, className = '' }) {
  const ref = useRef(null)
  const u = `mqb${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  useEffect(() => {
    if (!live || !ref.current) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // where the eyes sit, down the circle: mid-height on the whole robot, low on the head
    return watch(ref.current, { jumpy: jumpy && !still, eyeY: full ? 0.465 : 0.77 })
  }, [live, jumpy, full])

  const cls = ['mqb', full && 'mqb-full', entrance && `is-${entrance}`, className].filter(Boolean).join(' ')
  return (
    <svg
      ref={ref}
      className={cls}
      viewBox="0 0 100 100"
      style={look ? { '--ex': look[0], '--ey': look[1] } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <Paints u={u} full={full} />
      </defs>
      <circle cx="50" cy="50" r="50" fill={`url(#${u}bg)`} />
      {full ? <Whole u={u} /> : <Head u={u} />}
    </svg>
  )
}

/* Two eyes in their visor: the glow, then the eye; the pair moves as one (.mqb-eyes), each blinks itself. */
function Eyes({ u, at, y, rx, ry, glow }) {
  return (
    <g className="mqb-eyes">
      {at.map((x) => (
        <g key={x} className="mqb-eye">
          <ellipse cx={x} cy={y} rx={rx * glow} ry={ry * glow * 1.04} fill={`url(#${u}glow)`} />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${u}eye)`} />
        </g>
      ))}
    </g>
  )
}

/* ── the whole robot, standing in the circle on its shadow ── */
const FACE = 'M29 47A21 13.5 0 0 1 71 47A21 10.5 0 0 1 29 47Z' // the visor - the eyes are seen through it
const FACE_RIM = 'M27.8 47A22.2 14.7 0 0 1 72.2 47A22.2 11.7 0 0 1 27.8 47Z'

function Whole({ u }) {
  const f = (id) => `url(#${u}${id})`
  return (
    <>
      <ellipse className="mqb-shadow" cx="50" cy="94.6" rx="14" ry="2.4" fill={f('shadow')} />
      <g className="mqb-in">
        <g className="mqb-rig">
          {/* legs and feet (the body covers the tops of the legs) */}
          <rect x="41" y="80" width="6" height="11" rx="3" fill={f('limb')} />
          <rect x="53" y="80" width="6" height="11" rx="3" fill={f('limb')} />
          <ellipse cx="43.5" cy="90.8" rx="5.4" ry="3" fill={f('foot')} />
          <ellipse cx="56.5" cy="90.8" rx="5.4" ry="3" fill={f('foot')} />
          {/* arms, hanging a little outward from the shoulders (the body covers the shoulders) */}
          <g className="mqb-arm-l">
            <rect x="31" y="63.5" width="6.2" height="15" rx="3.1" transform="rotate(14 34 65)" fill={f('limb')} />
          </g>
          <g className="mqb-arm-r">
            <rect x="62.8" y="63.5" width="6.2" height="15" rx="3.1" transform="rotate(-14 66 65)" fill={f('limb')} />
          </g>
          {/* the body, with a light in its chest */}
          <path d="M36 67.5Q36 63 40.5 63H59.5Q64 63 64 67.5V75.5Q64 84 55.5 84H44.5Q36 84 36 75.5Z" fill={f('body')} />
          <rect x="43.5" y="68.5" width="13" height="8.5" rx="3.5" fill={f('glassb')} />
          <circle cx="50" cy="72.75" r="4.2" fill={f('glow')} />
          <circle cx="50" cy="72.75" r="2.1" fill={f('eye')} />
          <rect x="44" y="58" width="12" height="7" rx="2" fill={f('neck')} />
          {/* the head: the dome, the antenna in its cap, the face */}
          <g className="mqb-dome">
            <path d="M23 44A27 23 0 0 1 77 44A27 17 0 0 1 23 44Z" fill={f('head')} />
            <ellipse cx="37" cy="29.5" rx="6.5" ry="3.4" transform="rotate(-28 37 29.5)" fill={f('shine')} />
          </g>
          <g className="mqb-top">
            <g className="mqb-ant">
              <rect x="48.8" y="8" width="2.4" height="12" rx="1.2" fill={f('stick')} />
              <circle cx="50" cy="7.5" r="3" fill={f('ball')} />
            </g>
            <path d="M42.5 19v3a7.5 1.8 0 0 0 15 0v-3z" fill={f('cap')} />
            <ellipse cx="50" cy="19" rx="7.5" ry="1.8" fill={f('lid')} />
          </g>
          <g className="mqb-face">
            <path d={FACE_RIM} fill="#1f4a59" opacity="0.45" />
            <path d={FACE} fill={f('glassf')} />
            <g clipPath={f('f')}>
              <Eyes u={u} at={[41.5, 58.5]} y={46.5} rx={5.4} ry={4.7} glow={1.6} />
            </g>
            <path d="M31.5 44.3A19 11.8 0 0 1 37 38.4" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </>
  )
}

/* ── the head alone, peeking up from the bottom of the circle (the avatars) ── */
const VISOR = 'M10 150V95a40 35.5 0 0 1 80 0v55z'

function Head({ u }) {
  const f = (id) => `url(#${u}${id})`
  return (
    <g clipPath={f('p')}>
      <g className="mqb-in">
        <g className="mqb-rig">
          <g className="mqb-dome">
            <path d="M4 150V85a46 47 0 0 1 92 0v65z" fill={f('dome')} />
            <ellipse cx="31" cy="54" rx="11" ry="6" transform="rotate(-34 31 54)" fill={f('shine')} />
          </g>
          <g className="mqb-top">
            <g className="mqb-ant">
              <rect x="48.4" y="9" width="3.2" height="27" rx="1.6" fill={f('stick')} />
              <circle cx="50" cy="8.6" r="3.7" fill={f('ball')} />
            </g>
            <path d="M37 34.6v4.6a13 3 0 0 0 26 0v-4.6z" fill={f('cap')} />
            <ellipse cx="50" cy="34.6" rx="13" ry="3" fill={f('lid')} />
          </g>
          <g className="mqb-face">
            <path d="M8.4 150V95a41.6 37.2 0 0 1 83.2 0v55z" fill="#1f4a59" opacity="0.45" />
            <path d={VISOR} fill={f('glass')} />
            <g clipPath={f('v')}>
              <Eyes u={u} at={[34.5, 65.5]} y={77} rx={10.5} ry={9.2} glow={1.57} />
            </g>
            <path d="M21.8 72.5A38 33.5 0 0 1 31.5 65.7" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  )
}

/* The colours: a dusty pink circle; a glossy blue robot lit from the top left; black glass; cyan eyes. */
function Paints({ u, full }) {
  const id = (n) => `${u}${n}`
  return (
    <>
      <radialGradient id={id('bg')} cx="0.34" cy="0.26" r="0.85">
        <stop offset="0" stopColor="#f5cad2" />
        <stop offset="0.5" stopColor="#e7a8b5" />
        <stop offset="1" stopColor="#d48d9d" />
      </radialGradient>
      <radialGradient id={id('shine')}>
        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id('stick')} x1="0" x2="1">
        <stop offset="0" stopColor="#3d7689" />
        <stop offset="0.45" stopColor="#a3d3e0" />
        <stop offset="1" stopColor="#3a7184" />
      </linearGradient>
      <radialGradient id={id('ball')} cx="0.36" cy="0.3" r="0.75">
        <stop offset="0" stopColor="#d2f0f7" />
        <stop offset="0.45" stopColor="#7cb9cb" />
        <stop offset="1" stopColor="#3b7487" />
      </radialGradient>
      <linearGradient id={id('cap')} x1="0" x2="1">
        <stop offset="0" stopColor="#3a7285" />
        <stop offset="0.32" stopColor="#8cc4d4" />
        <stop offset="0.6" stopColor="#62a1b6" />
        <stop offset="1" stopColor="#32687a" />
      </linearGradient>
      <linearGradient id={id('lid')} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b2dce8" />
        <stop offset="1" stopColor="#6fadc1" />
      </linearGradient>
      <radialGradient id={id('glow')}>
        <stop offset="0" stopColor="#9ff2ff" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#4fd6ff" stopOpacity="0.5" />
        <stop offset="0.78" stopColor="#2fb8f0" stopOpacity="0.16" />
        <stop offset="1" stopColor="#2fb8f0" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id('eye')} cx="0.44" cy="0.4" r="0.62">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.45" stopColor="#e2fbff" />
        <stop offset="0.85" stopColor="#a5eefc" />
        <stop offset="1" stopColor="#7fe1f6" />
      </radialGradient>
      {full ? (
        <>
          <clipPath id={id('f')}>
            <path d={FACE} />
          </clipPath>
          <radialGradient id={id('head')} gradientUnits="userSpaceOnUse" cx="38" cy="30" r="44" fx="34" fy="26">
            <stop offset="0" stopColor="#bfe5f0" />
            <stop offset="0.22" stopColor="#8fc6d7" />
            <stop offset="0.58" stopColor="#5d9db3" />
            <stop offset="0.88" stopColor="#3f7b90" />
            <stop offset="1" stopColor="#30667a" />
          </radialGradient>
          <radialGradient id={id('body')} gradientUnits="userSpaceOnUse" cx="43" cy="66" r="26" fx="41" fy="64">
            <stop offset="0" stopColor="#a9d9e6" />
            <stop offset="0.35" stopColor="#6eaabe" />
            <stop offset="0.75" stopColor="#4a8ba1" />
            <stop offset="1" stopColor="#336d81" />
          </radialGradient>
          <linearGradient id={id('limb')} x1="0" x2="1">
            <stop offset="0" stopColor="#386f82" />
            <stop offset="0.4" stopColor="#7fb8ca" />
            <stop offset="1" stopColor="#356a7c" />
          </linearGradient>
          <radialGradient id={id('foot')} cx="0.42" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#9acfdd" />
            <stop offset="0.5" stopColor="#5795aa" />
            <stop offset="1" stopColor="#2f6375" />
          </radialGradient>
          <linearGradient id={id('neck')} x1="0" x2="1">
            <stop offset="0" stopColor="#21485a" />
            <stop offset="0.45" stopColor="#4a8396" />
            <stop offset="1" stopColor="#21485a" />
          </linearGradient>
          <radialGradient id={id('glassf')} gradientUnits="userSpaceOnUse" cx="50" cy="52" r="24">
            <stop offset="0" stopColor="#16232a" />
            <stop offset="0.7" stopColor="#0a1014" />
            <stop offset="1" stopColor="#05080a" />
          </radialGradient>
          <radialGradient id={id('glassb')} gradientUnits="userSpaceOnUse" cx="50" cy="73" r="8">
            <stop offset="0" stopColor="#16232a" />
            <stop offset="1" stopColor="#070b0d" />
          </radialGradient>
          <radialGradient id={id('shadow')}>
            <stop offset="0" stopColor="#7a2f45" stopOpacity="0.32" />
            <stop offset="1" stopColor="#7a2f45" stopOpacity="0" />
          </radialGradient>
        </>
      ) : (
        <>
          {/* round below, open above */}
          <clipPath id={id('p')}>
            <circle cx="50" cy="50" r="50" />
            <rect x="0" y="-70" width="100" height="120" />
          </clipPath>
          <clipPath id={id('v')}>
            <path d={VISOR} />
          </clipPath>
          <radialGradient id={id('dome')} gradientUnits="userSpaceOnUse" cx="36" cy="50" r="66" fx="31" fy="43">
            <stop offset="0" stopColor="#bfe5f0" />
            <stop offset="0.2" stopColor="#8fc6d7" />
            <stop offset="0.55" stopColor="#5d9db3" />
            <stop offset="0.85" stopColor="#3f7b90" />
            <stop offset="1" stopColor="#30667a" />
          </radialGradient>
          <radialGradient id={id('glass')} gradientUnits="userSpaceOnUse" cx="50" cy="100" r="44">
            <stop offset="0" stopColor="#16232a" />
            <stop offset="0.7" stopColor="#0a1014" />
            <stop offset="1" stopColor="#05080a" />
          </radialGradient>
        </>
      )}
    </>
  )
}
