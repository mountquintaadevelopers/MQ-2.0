/**
 * Plot filter buckets. Plot prices are intentionally NOT shown in the master plan & availability
 * section (they are given on request) - the reservation plan lives in pricing.reservation
 * (data/config.js) and is rendered by <ReservationPlan /> in PlotDetail.jsx.
 */
export const SIZES = [
  { id: 'all', label: 'Any', min: 0, max: Infinity },
  { id: 'u9500', label: 'Under 9,500 sq ft', min: 0, max: 9500 },
  { id: '9500-10000', label: '9,500-10,000 sq ft', min: 9500, max: 10000 },
  { id: '10000-10500', label: '10,000-10,500 sq ft', min: 10000, max: 10500 },
  { id: '10500+', label: '10,500 sq ft +', min: 10500, max: Infinity },
]
