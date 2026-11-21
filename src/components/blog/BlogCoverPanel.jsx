import { FileCheck, House, Leaf, MapPin, Sprout, Trees, TrendingUp } from 'lucide-react'
import { blogCategory } from '../../data/config.js'

/**
 * Stand-in for a post with no cover photo: a panel in its category's colour with the category's icon
 * (colours and icon names: config.js → blog.categories). size: 'card' | 'featured' | 'hero'.
 */
const ICONS = { Sprout, House, TrendingUp, MapPin, FileCheck, Trees }

export function BlogCoverPanel({ category, size = 'card', className = '' }) {
  const cat = blogCategory(category)
  const Icon = ICONS[cat?.icon] || Leaf
  return (
    <div
      className={`blog-cover-panel grain ${className}`}
      data-size={size}
      style={{ '--blog-category-color': cat?.color || 'var(--color-forest)' }}
      aria-hidden="true"
    >
      <Icon className="blog-cover-panel-icon" strokeWidth={1.1} />
      {size !== 'hero' && cat && <span className="blog-cover-panel-label">{cat.label}</span>}
    </div>
  )
}
