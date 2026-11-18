import { masterPlan } from '../../data/config.js'

/**
 * "Living plan" layer, shared by the plan views (home / Phase 1 map, the walk, the plot pages).
 * Place <PlanLife /> inside the plan's <svg> (plan coordinates): light flows down the existing nala
 * and soft lights travel the internal roads. Place <PlanClouds /> over the plan frame: slow cloud
 * shadows drift across. Both are decorative (aria-hidden) and switched off for reduced motion.
 * `tone`: 'light' for plans on a white/sand frame (slightly stronger strokes), 'dark' otherwise.
 */
export function PlanLife({ tone = 'light' }) {
  return (
    <g className="pl-life pointer-events-none" data-tone={tone} aria-hidden="true">
      {masterPlan.stream && (
        <>
          <path d={masterPlan.stream} pathLength="1" className="pl-flow" />
          <path d={masterPlan.stream} pathLength="1" className="pl-flow pl-flow-2" />
        </>
      )}
      {(masterPlan.roads || []).map((d, i) => (
        <g key={d}>
          <path d={d} pathLength="1" className="pl-car" style={{ '--r': i }} />
          <path d={d} pathLength="1" className="pl-car pl-car-2" style={{ '--r': i }} />
        </g>
      ))}
    </g>
  )
}

export function PlanClouds({ className = '' }) {
  return <span className={`pl-clouds pointer-events-none absolute inset-0 ${className}`} aria-hidden="true" />
}
