/** "26–50 of 132" with Previous / Next (25 leads a page). onPage(page number). */
export function Pagination({ page, pageSize, total, onPage }) {
  if (!total) return null
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  return (
    <nav className="dash-pagination" aria-label="Pages">
      <p className="dash-pagination-count">
        {from}–{to} of {total}
      </p>
      <div className="dash-pagination-buttons">
        <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={to >= total} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </div>
    </nav>
  )
}
