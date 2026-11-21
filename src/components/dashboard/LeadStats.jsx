import { LEAD_STATUSES } from '../../lib/leadQueries.js'

/**
 * The number cards for the chosen dates: Total leads, one per status, and Conversion %
 * (converted ÷ total). stats = { total, byStatus: { new: 4, … } } or null while loading.
 */
export function LeadStats({ stats }) {
  const total = stats?.total
  const count = (status) => (stats ? stats.byStatus[status] || 0 : null)
  const conversion = total ? `${Math.round((count('converted') / total) * 1000) / 10}%` : stats ? '0%' : null

  const cards = [
    { key: 'total', label: 'Total leads', value: total },
    ...LEAD_STATUSES.map((s) => ({ key: s.value, label: s.label, value: count(s.value), status: s.value })),
    { key: 'conversion', label: 'Conversion', value: conversion },
  ]

  return (
    <dl className="dash-stats">
      {cards.map((card) => (
        <div key={card.key} className="dash-stat-card" data-status={card.status}>
          <dt className="dash-stat-label">{card.label}</dt>
          <dd className="dash-stat-value">{card.value ?? '–'}</dd>
        </div>
      ))}
    </dl>
  )
}
