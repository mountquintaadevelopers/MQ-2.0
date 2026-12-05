'use client'

import { useEffect, useId, useRef, useState } from 'react'

/**
 * Artwork for "From booking to registration" - quiet still lifes in white frosted glass on a soft,
 * neutral grey-white with a fine grain (no people, no cartoons, no dots). Green is kept to one small
 * accent per picture, so the section reads white with a touch of the brand colour:
 *   plot          grey contour lines of the land, your plot raised as a glass tile (its boundary in
 *                 green), a beam of light on it
 *   legal         a stack of frosted documents, the top one sealed in green
 *   instalments   a glass dial: what was paid before in grey, the two instalments in green
 *   registration  a frosted-glass key
 * Inline SVG (crisp at any size, nothing to download), drawn once - nothing moves. Decorative: the
 * card text says it all. Each instance gets its own ids (useId), so gradients never clash.
 */
const P = {
  olive: '#426001', // the one accent
  oliveLight: '#86ab3e',
  ink: '#1f201d', // lines, text and shadows (used at low opacity)
  warm: '#f1e8d6', // a faint warm light
}
const r1 = (v) => Math.round(v * 10) / 10
// every scene fills its frame and is cropped to it (centred)
const SVG = { preserveAspectRatio: 'xMidYMid slice', width: '100%', height: '100%', focusable: 'false', style: { display: 'block' } }

/* ── shared: background, materials, grain ── */
function Defs({ u }) {
  return (
    <defs>
      <linearGradient id={`${u}bg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fbfbf9" />
        <stop offset="1" stopColor="#ebebe7" />
      </linearGradient>
      <radialGradient id={`${u}glow`}>
        <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${u}warm`}>
        <stop offset="0" stopColor={P.warm} stopOpacity="0.8" />
        <stop offset="1" stopColor={P.warm} stopOpacity="0" />
      </radialGradient>
      {/* frosted glass: bright at the top left, misting towards the bottom right */}
      <linearGradient id={`${u}glass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.97" />
        <stop offset="0.5" stopColor="#fff" stopOpacity="0.66" />
        <stop offset="1" stopColor="#ecece8" stopOpacity="0.78" />
      </linearGradient>
      <linearGradient id={`${u}edge`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.4" />
      </linearGradient>
      <radialGradient id={`${u}seal`} cx="0.38" cy="0.32" r="0.75">
        <stop offset="0" stopColor={P.oliveLight} />
        <stop offset="1" stopColor={P.olive} />
      </radialGradient>
      {/* the beam over the plot: a faint green rising from the tile, fading out (same accent as the boundary) */}
      <linearGradient id={`${u}beam`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={P.olive} stopOpacity="0.55" />
        <stop offset="1" stopColor={P.olive} stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${u}tile`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#efefeb" />
      </linearGradient>
      <filter id={`${u}soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="9" />
      </filter>
      <filter id={`${u}grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.19  0 0 0 0.07 0" />
      </filter>
    </defs>
  )
}
function Backdrop({ u, w, h, orbs }) {
  return (
    <>
      <rect width={w} height={h} fill={`url(#${u}bg)`} />
      {orbs.map(([cx, cy, r, tone]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={`url(#${u}${tone})`} />
      ))}
    </>
  )
}
const Grain = ({ u, w, h }) => <rect width={w} height={h} filter={`url(#${u}grain)`} />
/** a small four-point glint */
const Glint = ({ x, y, s = 7, o = 0.95 }) => (
  <path d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`} fill="#fff" opacity={o} />
)

/* ── plot: grey contour lines of the land, the plot raised as a glass tile, a beam of light on it ── */
/** one closed contour line: a wobbly ellipse, smoothed (Catmull-Rom → Bézier), rounded so server and
 *  browser draw exactly the same path */
function contour(cx, cy, R, k, squash = 0.58, n = 40) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    const w = 1 + 0.09 * Math.sin(3 * t + k * 0.55) + 0.05 * Math.sin(5 * t + 1.3 + k * 0.35) + 0.025 * Math.sin(8 * t + k)
    pts.push([cx + Math.cos(t) * R * w, cy + Math.sin(t) * R * w * squash])
  }
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n]
    const p1 = pts[i]
    const p2 = pts[(i + 1) % n]
    const p3 = pts[(i + 2) % n]
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`
  }
  return `${d}Z`
}
const CONTOURS = Array.from({ length: 11 }, (_, k) => contour(318 - k * 5, 200 + k * 3, 26 + k * 30, k))
// the plot tile: top face, then its two visible sides (8px thick)
const TILE_TOP = '150,272 226,262 246,292 166,304'
const TILE_FRONT = '166,304 246,292 246,300 166,312'
const TILE_SIDE = '150,272 166,304 166,312 150,280'
const TILE_C = [197, 283]

function Plot({ u }) {
  const [tx, ty] = TILE_C
  return (
    <svg viewBox="0 0 540 400" {...SVG}>
      <Defs u={u} />
      <Backdrop
        u={u}
        w={540}
        h={400}
        orbs={[
          [470, 50, 200, 'warm'],
          [300, 210, 230, 'glow'],
        ]}
      />
      {/* the land: fine grey contour lines */}
      {CONTOURS.map((d, k) => (
        <path key={k} d={d} fill="none" stroke={P.ink} strokeOpacity={r1(0.17 - k * 0.01)} strokeWidth="1.1" />
      ))}
      {/* your plot: a raised glass tile, lit from above (drawn a little larger than the map scale) */}
      <g transform={`translate(${tx} ${ty}) scale(1.35) translate(${-tx} ${-ty})`}>
        <ellipse cx={tx + 10} cy={ty + 24} rx="64" ry="11" fill={P.ink} opacity="0.16" filter={`url(#${u}soft)`} />
        <ellipse cx={tx} cy={ty} rx="92" ry="30" fill={`url(#${u}glow)`} />
        <polygon points={TILE_SIDE} fill="#d7d7d2" />
        <polygon points={TILE_FRONT} fill="#e2e2dd" />
        <polygon points={TILE_TOP} fill={`url(#${u}tile)`} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
        {/* the plot boundary - the green accent */}
        <polygon points="160,274 222,266 238,290 172,299" fill="none" stroke={P.olive} strokeOpacity="0.85" strokeWidth="1.3" strokeDasharray="4 4" />
        {/* the beam of light, ending in a glint */}
        <rect x={tx - 1.2} y={ty - 112} width="2.4" height="112" rx="1.2" fill={`url(#${u}beam)`} />
        <circle cx={tx} cy={ty - 116} r="9" fill={P.ink} opacity="0.14" filter={`url(#${u}soft)`} />
        <circle cx={tx} cy={ty - 118} r="26" fill={`url(#${u}glow)`} />
        <Glint x={tx} y={ty - 118} s={9} o={1} />
      </g>
      <Glint x={tx + 40} y={ty - 170} s={6} o={0.9} />
      <Grain u={u} w={540} h={400} />
    </svg>
  )
}

/* ── legal: a stack of frosted documents, the top one sealed ── */
function Sheet({ u, x, y, a, lines = 5, children }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x="-69" y="-86" width="150" height="190" rx="14" fill={P.ink} opacity="0.12" filter={`url(#${u}soft)`} />
      <rect x="-75" y="-95" width="150" height="190" rx="14" fill={`url(#${u}glass)`} stroke={`url(#${u}edge)`} strokeWidth="1.6" />
      <rect x="-75" y="-95" width="150" height="190" rx="14" fill="none" stroke={P.ink} strokeOpacity="0.07" />
      <rect x="-52" y="-68" width="68" height="7" rx="3.5" fill={P.ink} opacity="0.32" />
      {[104, 92, 100, 78, 96, 70].slice(0, lines).map((w, k) => (
        <rect key={k} x="-52" y={-46 + k * 14} width={w} height="5" rx="2.5" fill={P.ink} opacity="0.1" />
      ))}
      {children}
    </g>
  )
}
function Legal({ u }) {
  return (
    <svg viewBox="0 0 460 368" {...SVG}>
      <Defs u={u} />
      <Backdrop
        u={u}
        w={460}
        h={368}
        orbs={[
          [262, 176, 178, 'glow'],
          [118, 86, 120, 'warm'],
        ]}
      />
      <Sheet u={u} x={198} y={182} a={-11} lines={4} />
      <Sheet u={u} x={222} y={178} a={-3} lines={5} />
      <Sheet u={u} x={248} y={182} a={6} lines={6}>
        {/* the seal - the green accent */}
        <circle cx="42" cy="62" r="29" fill={P.ink} opacity="0.18" filter={`url(#${u}soft)`} />
        <circle cx="40" cy="58" r="27" fill={`url(#${u}seal)`} />
        <circle cx="40" cy="58" r="21" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.3" />
        <path d="M30 58l7 7 14-15" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 46a22 22 0 0 1 14-10" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
      </Sheet>
      <Glint x={330} y={92} s={7} />
      <Glint x={128} y={268} s={5} o={0.8} />
      <Grain u={u} w={460} h={368} />
    </svg>
  )
}

/* ── instalments: a glass dial - paid before in grey, the instalments in green ── */
const DIAL = { cx: 230, cy: 176 }
const TICKS = Array.from({ length: 60 }, (_, k) => {
  const a = (k / 60) * Math.PI * 2 - Math.PI / 2
  const long = k % 15 === 0
  const r0 = long ? 104 : 108
  return `M${r1(DIAL.cx + Math.cos(a) * r0)} ${r1(DIAL.cy + Math.sin(a) * r0)}L${r1(DIAL.cx + Math.cos(a) * 114)} ${r1(DIAL.cy + Math.sin(a) * 114)}`
}).join('')

function Instalments({ u, parts = [22, 30, 20] }) {
  const { cx, cy } = DIAL
  const total = parts.reduce((t, p) => t + p, 0)
  let at = 0
  // the first part (paid before these instalments) in grey; the instalments in the brand green
  const arcs = parts.map((p, k) => {
    const arc = { from: at, len: p, color: k === 0 ? '#cfd0ca' : P.olive }
    at += p
    return arc
  })
  return (
    <svg viewBox="0 0 460 368" {...SVG}>
      <Defs u={u} />
      <Backdrop
        u={u}
        w={460}
        h={368}
        orbs={[
          [230, 170, 190, 'glow'],
          [372, 62, 110, 'warm'],
        ]}
      />
      {/* the glass disc */}
      <ellipse cx={cx + 8} cy={cy + 122} rx="108" ry="14" fill={P.ink} opacity="0.16" filter={`url(#${u}soft)`} />
      <circle cx={cx} cy={cy} r="122" fill={`url(#${u}glass)`} stroke={`url(#${u}edge)`} strokeWidth="1.8" />
      <circle cx={cx} cy={cy} r="122" fill="none" stroke={P.ink} strokeOpacity="0.06" />
      <path d={TICKS} stroke={P.ink} strokeOpacity="0.18" strokeWidth="1.3" strokeLinecap="round" />
      {/* the track, then each payment as an arc from the top, clockwise */}
      <circle cx={cx} cy={cy} r="90" fill="none" stroke="#e6e6e2" strokeWidth="16" />
      <g transform={`rotate(-90 ${cx} ${cy})`}>
        {arcs.map((a) => (
          <circle
            key={a.from}
            cx={cx}
            cy={cy}
            r="90"
            fill="none"
            stroke={a.color}
            strokeWidth="16"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={`${Math.max(0.5, a.len - 2.2)} ${100 - Math.max(0.5, a.len - 2.2)}`}
            strokeDashoffset={-(a.from + 1.1)}
          />
        ))}
      </g>
      {/* the figure in the middle */}
      <text x={cx} y={cy + 8} textAnchor="middle" fontSize="44" fontWeight="600" letterSpacing="-1" fill={P.ink} style={{ fontFamily: 'var(--font-sans)' }}>
        {total}%
      </text>
      <text x={cx} y={cy + 32} textAnchor="middle" fontSize="12.5" letterSpacing="0.4" fill="#76776f" style={{ fontFamily: 'var(--font-sans)' }}>
        paid so far
      </text>
      <Glint x={cx - 86} y={cy - 96} s={7} />
      <Grain u={u} w={460} h={368} />
    </svg>
  )
}

/* ── registration: a frosted-glass key ── */
// the key, pointing right, centred on the origin (the hole is drawn the other way round, so it stays
// open with the default fill rule)
const KEY =
  'M-143 0a48 48 0 1 1 96 0a48 48 0 1 1 -96 0Z' +
  'M-114 0a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z' +
  'M-50 -11H120A11 11 0 0 1 120 11H-50Z' +
  'M78 11H95V33Q95 38 90 38H83Q78 38 78 33Z' +
  'M104 11H118V27Q118 32 113 32H109Q104 32 104 27Z'

function Registration({ u }) {
  return (
    <svg viewBox="0 0 460 368" {...SVG}>
      <Defs u={u} />
      <Backdrop
        u={u}
        w={460}
        h={368}
        orbs={[
          [190, 168, 168, 'glow'],
          [336, 112, 132, 'warm'],
        ]}
      />
      <g transform="translate(236 176) rotate(-28)">
        <path d={KEY} fill={P.ink} opacity="0.16" filter={`url(#${u}soft)`} transform="translate(12 20)" />
        <path d={KEY} fill="none" stroke={P.ink} strokeOpacity="0.12" strokeWidth="3" />
        <path d={KEY} fill={`url(#${u}glass)`} stroke={`url(#${u}edge)`} strokeWidth="1.6" strokeLinejoin="round" />
        {/* light along the top edges */}
        <path d="M-40 -6H112" stroke="#fff" strokeOpacity="0.9" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M-130 -22A40 40 0 0 1 -98 -42" fill="none" stroke="#fff" strokeOpacity="0.95" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="-95" cy="0" r="19" fill="none" stroke={P.ink} strokeOpacity="0.1" strokeWidth="1.2" />
      </g>
      <Glint x={128} y={98} s={8} />
      <Glint x={352} y={250} s={6} o={0.9} />
      <Glint x={312} y={86} s={4.5} o={0.8} />
      <Grain u={u} w={460} h={368} />
    </svg>
  )
}

const SCENES = { plot: Plot, legal: Legal, instalments: Instalments, registration: Registration }

/* Drawn in the browser, as the card comes within ~600px of the screen - not in the page's HTML. The four
   pictures were ~36 KB of every page they are on (home, the farmland pages, every plot page); the frame
   (.jx-media) keeps its size and pale grey until then, so nothing moves. */
export function JourneyArt({ scene, parts, className = '' }) {
  const u = `jx${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const Scene = SCENES[scene] || Plot
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return setNear(true)
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true)
          io.disconnect()
        }
      },
      { rootMargin: '600px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <span ref={ref} className={className} aria-hidden="true">
      {near && <Scene u={u} parts={parts} />}
    </span>
  )
}
