'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ExternalLink, Eye, Loader2, PenLine, Plus, Search, Trash2 } from 'lucide-react'
import { DashSelect } from '../components/dashboard/DashSelect.jsx'
import { ConfirmDialog, DoneDialog } from '../components/dashboard/blog/BlogDialogs.jsx'
import { createSupabaseBrowser } from '../lib/supabaseBrowser.js'
import { createDraft, deletePost } from '../lib/blogActions.js'
import { STATUS_LABELS, displayStatus } from '../lib/blogSeo.js'
import { formatPostDate } from '../lib/format.js'
import { timeAgo } from '../lib/leadQueries.js'

/**
 * /dashboard/blogs - every post (drafts too; SEO writers only): Title, Status (Draft / Published /
 * Scheduled), Published, Last edited, and Edit · Preview · View on site · Delete. Search and a status
 * filter. "New post" creates a draft (draft-<random>) and opens it.
 */
const FILTERS = [{ value: '', label: 'All statuses' }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))]

export function DashboardBlogs() {
  const router = useRouter()
  const supabase = useMemo(() => createSupabaseBrowser(), [])
  const [posts, setPosts] = useState(null) // null while loading
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [creating, setCreating] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [done, setDone] = useState(null)

  const load = useCallback(async () => {
    const { data, error: loadError } = await supabase
      .from('blog_posts')
      .select('id, slug, title, status, published_at, updated_at')
      .order('updated_at', { ascending: false })
    if (loadError) setError(loadError.message)
    setPosts(data || [])
  }, [supabase])

  useEffect(() => {
    load()
  }, [load])

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return (posts || []).filter((p) => {
      if (statusFilter && displayStatus(p) !== statusFilter) return false
      const haystack = `${p.title} ${p.slug}`.toLowerCase()
      return words.every((w) => haystack.includes(w))
    })
  }, [posts, query, statusFilter])

  const newPost = async () => {
    setCreating(true)
    const r = await createDraft()
    if (r.ok) router.push(`/dashboard/blogs/${r.id}`)
    else {
      setCreating(false)
      setError(r.message || 'Couldn’t create a post.')
    }
  }

  const confirmDelete = async () => {
    setDeleting(true)
    const r = await deletePost(toDelete.id)
    setDeleting(false)
    setToDelete(null)
    if (!r.ok) return setError(r.message || 'Couldn’t delete the post.')
    setDone({ title: 'Blog deleted', message: 'The post is gone.' })
    load()
  }

  return (
    <div>
      <div className="dash-page-head">
        <h1 className="dash-page-title">Blogs</h1>
        <button type="button" className="dash-button dash-button-primary" onClick={newPost} disabled={creating}>
          {creating ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} New post
        </button>
      </div>

      <div className="dash-filters">
        <div className="dash-filters-main">
          <DashSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={FILTERS} />
          <label className="dash-search">
            <Search className="size-4" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title or address" aria-label="Search posts" />
          </label>
        </div>
      </div>

      {error && (
        <p className="blog-field-error mb-3" role="alert">
          {error}
        </p>
      )}

      {posts === null ? (
        <div className="dash-card dash-empty">
          <p className="dash-card-note">Loading…</p>
        </div>
      ) : !posts.length ? (
        <div className="dash-card dash-empty">
          <PenLine className="dash-empty-icon" aria-hidden="true" strokeWidth={1.5} />
          <p className="dash-empty-title">No posts yet</p>
          <p className="dash-empty-text">No posts yet – click ‘New post’ to write the first one.</p>
        </div>
      ) : !shown.length ? (
        <div className="dash-card dash-empty">
          <p className="dash-empty-title">Nothing matches</p>
          <button
            type="button"
            className="dash-button dash-button-secondary dash-button-small"
            onClick={() => {
              setQuery('')
              setStatusFilter('')
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="dash-card dash-table-card">
          <table className="dash-table blog-admin-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Status</th>
                <th scope="col">Published</th>
                <th scope="col">Last edited</th>
                <th scope="col">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const status = displayStatus(p)
                return (
                  <tr key={p.id}>
                    <td className="dash-table-name-cell">
                      <Link href={`/dashboard/blogs/${p.id}`} className="dash-row-name">
                        {p.title || 'Untitled draft'}
                      </Link>
                      <span className="blog-admin-slug">/blog/{p.slug}</span>
                    </td>
                    <td data-label="Status">
                      <span className="blog-status-pill" data-status={status}>
                        {STATUS_LABELS[status]}
                      </span>
                    </td>
                    <td data-label="Published">
                      {status === 'draft' ? 'Not yet' : status === 'scheduled' ? `Scheduled · ${formatPostDate(p.published_at)}` : formatPostDate(p.published_at)}
                    </td>
                    <td data-label="Last edited">
                      <time dateTime={p.updated_at} title={new Date(p.updated_at).toLocaleString('en-IN')}>
                        {timeAgo(p.updated_at)}
                      </time>
                    </td>
                    <td data-label="Actions">
                      <span className="blog-admin-actions">
                        <Link href={`/dashboard/blogs/${p.id}`} className="dash-icon-button" aria-label={`Edit ${p.title || 'draft'}`} title="Edit">
                          <PenLine className="size-4" aria-hidden="true" />
                        </Link>
                        <Link href={`/dashboard/blogs/${p.id}/preview`} className="dash-icon-button" aria-label="Preview" title="Preview">
                          <Eye className="size-4" aria-hidden="true" />
                        </Link>
                        {status === 'published' ? (
                          <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="dash-icon-button" aria-label="View on site" title="View on site">
                            <ExternalLink className="size-4" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="dash-icon-button blog-admin-action-off" title="Not on the website yet" aria-hidden="true">
                            <ExternalLink className="size-4" />
                          </span>
                        )}
                        <button type="button" className="dash-icon-button" onClick={() => setToDelete(p)} aria-label="Delete" title="Delete">
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title={toDelete?.status === 'published' ? 'Delete this post?' : 'Delete this draft?'}
        message={
          toDelete?.status === 'published'
            ? `“${toDelete.title || 'This post'}” will be deleted for good and will disappear from the website.`
            : 'This draft will be deleted for good.'
        }
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
      <DoneDialog done={done} onClose={() => setDone(null)} />
    </div>
  )
}
