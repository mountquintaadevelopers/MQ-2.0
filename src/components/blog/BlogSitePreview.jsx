'use client'

import { useEffect, useState } from 'react'
import { Eye } from 'lucide-react'
import { BlogPost } from '../../views/BlogPost.jsx'

/**
 * "View on site" (/blog/preview/<id>): a post that isn't published yet (or a live post's unsaved changes), shown
 * inside the real website - header, footer, chat - exactly as visitors will see it once published, with a small
 * "Preview – not published yet" note. The editor hands over unsaved changes of a live post in localStorage
 * (this opens in a new tab); otherwise the saved version is shown. The enquiry form can't be sent from here.
 */
export const VIEW_ON_SITE_KEY = (id) => `mq_blog_view_${id}`

export function BlogSitePreview({ post }) {
  const [shown, setShown] = useState(post)

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(VIEW_ON_SITE_KEY(post.id)) || 'null')
      if (stored?.base === post.updated_at) setShown({ ...post, ...stored.post })
    } catch {
      /* storage unavailable - the saved version is shown */
    }
  }, [post])

  const live = post.status === 'published' && new Date(post.published_at).getTime() <= Date.now()
  return (
    <>
      <BlogPost post={{ ...shown, published_at: shown.published_at || new Date().toISOString() }} preview />
      <p className="blog-site-preview-note" role="status">
        <Eye className="size-4 shrink-0" aria-hidden="true" />
        {live ? 'Preview – unsaved changes are not on the website yet' : 'Preview – not published yet'}
      </p>
    </>
  )
}
