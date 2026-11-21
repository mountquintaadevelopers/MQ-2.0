import { Search } from 'lucide-react'
import { blog } from '../../data/config.js'

/**
 * The bar above the /blog grid: category chips ("All" first - only categories that have posts),
 * a search box and Newest / Oldest. Controlled by views/BlogIndex.jsx.
 */
export function BlogFilters({ categories, category, onCategory, query, onQuery, sort, onSort }) {
  const chips = [{ value: '', label: 'All' }, ...blog.categories.filter((c) => categories.has(c.value))]
  return (
    <div className="blog-filters">
      <div className="blog-filter-chips" role="group" aria-label="Category">
        {chips.map((chip) => (
          <button key={chip.value} type="button" className="blog-chip" aria-pressed={category === chip.value} onClick={() => onCategory(chip.value)}>
            {chip.label}
          </button>
        ))}
      </div>
      <div className="blog-filter-tools">
        <label className="blog-search">
          <Search className="size-4" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search the blog" aria-label="Search the blog" />
        </label>
        <div className="blog-sort" role="group" aria-label="Sort">
          {[
            ['newest', 'Newest'],
            ['oldest', 'Oldest'],
          ].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={sort === value} onClick={() => onSort(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
