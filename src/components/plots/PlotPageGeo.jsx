/**
 * Geometry on the master plan, shared by the plot page (/view-plots/plot-N).
 * Plot outlines (plot.shape.points) and markers are in the ORIGINAL 577×817 plan pixels;
 * masterPlan.viewBox is the cleaned image's crop window.
 */
import { masterPlan, plots } from '../../data/config.js'

export const parsePts = (points) =>
  points
    .trim()
    .split(/\s+/)
    .map((p) => p.split(',').map(Number))

const polyArea = (pts) =>
  Math.abs(pts.reduce((a, [x0, y0], i) => a + x0 * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * y0, 0)) / 2

const centroid = (pts) => {
  let a = 0
  let cx = 0
  let cy = 0
  pts.forEach(([x0, y0], i) => {
    const [x1, y1] = pts[(i + 1) % pts.length]
    const f = x0 * y1 - x1 * y0
    a += f
    cx += (x0 + x1) * f
    cy += (y0 + y1) * f
  })
  return { x: cx / (3 * a), y: cy / (3 * a) }
}

const bbox = (pts) => {
  const xs = pts.map(([x]) => x)
  const ys = pts.map(([, y]) => y)
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }
}

/** Metres per plan pixel, calibrated from the plots' real areas vs their traced areas. */
export const M_PER_PX = (() => {
  let m2 = 0
  let px = 0
  for (const p of plots) {
    m2 += p.size * 0.092903
    px += polyArea(parsePts(p.shape.points))
  }
  return Math.sqrt(m2 / px)
})()

export const CENTRES = Object.fromEntries(plots.map((p) => [p.id, centroid(parsePts(p.shape.points))]))
export const BOXES = Object.fromEntries(plots.map((p) => [p.id, bbox(parsePts(p.shape.points))]))
const MARKERS = Object.fromEntries(masterPlan.markers.map((m) => [m.id, m]))
export const pointOf = (at) => (typeof at === 'string' ? MARKERS[at] : at)
export const metres = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * M_PER_PX
const roundM = (m) => Math.max(10, Math.round(m / 10) * 10)
export const fmtM = (m) => (m < 1000 ? `~${roundM(m)} m` : `~${(m / 1000).toFixed(1)} km`)
export const walkMin = (m) => Math.max(1, Math.round(m / 75))

/** The n plots closest to `plot` (by centre), with distance in metres. */
export const neighboursOf = (plot, n = 4) =>
  plots
    .filter((p) => p.id !== plot.id)
    .map((p) => ({ ...p, m: metres(CENTRES[plot.id], CENTRES[p.id]) }))
    .sort((a, b) => a.m - b.m)
    .slice(0, n)

/** Plan crop window, as numbers: [x, y, width, height]. */
export const VIEW = masterPlan.viewBox.split(' ').map(Number)
