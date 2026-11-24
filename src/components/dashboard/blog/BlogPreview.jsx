'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Eye } from 'lucide-react'
import { BlogPost } from '../../../views/BlogPost.jsx'

/**
 * /dashboard/blogs/<id>/preview - the post exactly as the website shows it (the same BlogPost component),
 * full-screen over the dashboard, with a bar "Preview – this is how the post will look on the website".
 * A live post's unsaved changes are handed over by the editor in this tab (sessionStorage) and shown
 * instead of the saved version. The enquiry form is shown but can't be sent here.
 */
export function BlogPreview({ post }) {
  const [shown, setShown] = useState(post)

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(`mq_blog_unsaved_${post.id}`) || 'null')
      if (stored?.base === post.updated_at) setShown({ ...post, ...stored.post })
    } catch {
      /* storage unavailable - the saved version is shown */
    }
  }, [post])

  return (
    // data-lenis-prevent: this panel scrolls by itself, even if the website's smooth scrolling is running
    <div className="blog-preview-overlay" data-lenis-prevent>
      <div className="blog-preview-bar" role="status">
        <Eye className="size-4 shrink-0" aria-hidden="true" />
        <p>Preview – this is how the post will look on the website</p>
        <Link href={`/dashboard/blogs/${post.id}`} className="dash-button dash-button-primary dash-button-small">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back to the editor
        </Link>
      </div>
      <BlogPost post={{ ...shown, published_at: shown.published_at || new Date().toISOString() }} preview />
    </div>
  )
}
