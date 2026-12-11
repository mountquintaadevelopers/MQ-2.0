'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArchiveRestore, ExternalLink, Eye, Loader2, PenLine, Plus, Search, Trash2 } from 'lucide-react'
import { DashSelect } from '../components/dashboard/DashSelect.jsx'
import { ConfirmDialog, DoneDialog, TemplateDialog } from '../components/dashboard/blog/BlogDialogs.jsx'
import { createSupabaseBrowser } from '../lib/supabaseBrowser.js'
import { createDraft, deletePost, deletePostForever, restorePost } from '../lib/blogActions.js'
import { BIN_DAYS, STATUS_LABELS, displayStatus, purgeDate } from '../lib/blogSeo.js'
import { formatPostDate } from '../lib/format.js'
import { timeAgo } from '../lib/leadQueries.js'

/**
 * /dashboard/blogs - every post (drafts too; SEO writers only), in two views:
 *  • Posts: Title, Status (Draft / Published / Scheduled), Published, Last edited, Actions (Edit · Preview ·
 *    View on site · Delete). Search and a status filter. "New post" asks for a template, creates a draft (draft-<random>) and opens it.
 *  • Recycle bin: deleted posts - off the website, restorable for BIN_DAYS days, then deleted for good by the
 *    database. Title, Status (as it was), Deleted, Deleted for good on, Actions (Restore · Delete for good).
 */
const FILTERS = [{ value: '', label: 'All statuses' }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))]

export function DashboardBlogs() {
  const router = useRouter()
  const supabase = useMemo(() => createSupabaseBrowser(), [])
  const [posts, setPosts] = useState(null) // null while loading
  const [error, setError] = useState('')
  const [view, setView] = useState('posts') // 'posts' | 'bin'
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [choosing, setChoosing] = useState(false) // the "Choose a template" dialog
  const [creating, setCreating] = useState(null) // the template being opened
  const [createError, setCreateError] = useState('')
  const [confirm, setConfirm] = useState(null) // { kind: 'bin' | 'forever', post }
  const [working, setWorking] = useState(false)
  const [done, setDone] = useState(null)

  const load = useCallback(async () => {
    const fields = 'id, slug, title, status, published_at, updated_at'
    let { data, error: loadError } = await supabase.from('blog_posts').select(`${fields}, deleted_at`).order('updated_at', { ascending: false })
    // before supabase/migrations/009 has run there is no deleted_at column: show the posts without a Recycle bin
    if (loadError?.code === '42703') {
      ;({ data, error: loadError } = await supabase.from('blog_posts').select(fields).order('updated_at', { ascending: false }))
      if (!loadError) setError('The Recycle bin needs supabase/migrations/009_blog_recycle_bin.sql to be run in Supabase.')
    }
    if (loadError) setError(loadError.message)
    setPosts(data || [])
  }, [supabase])

  useEffect(() => {
    load()
  }, [load])

  const inBin = (p) => !!p.deleted_at
  const binCount = (posts || []).filter(inBin).length
  const viewPosts = useMemo(() => (posts || []).filter((p) => (view === 'bin' ? inBin(p) : !inBin(p))), [posts, view])

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    return viewPosts.filter((p) => {
      if (view === 'posts' && statusFilter && displayStatus(p) !== statusFilter) return false
      const haystack = `${p.title} ${p.slug}`.toLowerCase()
      return words.every((w) => haystack.includes(w))
    })
  }, [viewPosts, view, query, statusFilter])

  const newPost = async (template) => {
    setCreating(template)
    setCreateError('')
    let r
    try {
      r = await createDraft(template)
    } catch {
      r = { ok: false, message: 'Couldn’t reach the server – check the connection and try again.' }
    }
    if (r.ok) router.push(`/dashboard/blogs/${r.id}`)
    else {
      setCreating(null)
      setCreateError(r.message || 'Couldn’t create a post.')
    }
  }

  /** Delete (to the bin) / Delete for good, after the confirm dialog. */
  const runConfirmed = async () => {
    const { kind, post } = confirm
    setWorking(true)
    const r = kind === 'bin' ? await deletePost(post.id) : await deletePostForever(post.id)
    setWorking(false)
    setConfirm(null)
    if (!r.ok) return setError(r.message || 'Couldn’t delete the post.')
    setDone(
      kind === 'bin'
        ? { title: 'Moved to the Recycle bin', message: `You can restore it from the Recycle bin for ${BIN_DAYS} days.` }
        : { title: 'Blog deleted', message: 'The post is gone for good.' }
    )
    load()
  }

  const restore = async (post) => {
    setWorking(true)
    const r = await restorePost(post.id)
    setWorking(false)
    if (!r.ok) return setError(r.message || 'Couldn’t restore the post.')
    setDone({
      title: 'Blog restored',
      message: r.live ? 'It’s back on the website, just as it was.' : 'It’s back in your posts, just as it was.',
      viewHref: r.live ? `/blog/${r.slug}` : null,
    })
    load()
  }

  const clearFilters = () => {
    setQuery('')
    setStatusFilter('')
  }

  return (
    <div>
      <div className="dash-page-head">
        <h1 className="dash-page-title">{view === 'bin' ? 'Recycle bin' : 'Blogs'}</h1>
        {view === 'posts' && (
          <button type="button" className="dash-button dash-button-primary" disabled={!!creating}
            onClick={() => {
              setCreateError('')
              setChoosing(true)
            }}
          >
            {creating ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} New post
          </button>
        )}
      </div>

      <div className="dash-filters">
        <div className="dash-filters-main">
          {view === 'posts' && <DashSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={FILTERS} />}
          <label className="dash-search">
            <Search className="size-4" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title or address" aria-label="Search posts" />
          </label>
        </div>
        <div className="dash-segmented" role="group" aria-label="Show">
          <button type="button" aria-pressed={view === 'posts'} onClick={() => setView('posts')}>
            Posts
          </button>
          <button type="button" aria-pressed={view === 'bin'} onClick={() => setView('bin')}>
            Recycle bin{binCount ? ` (${binCount})` : ''}
          </button>
        </div>
      </div>

      {view === 'bin' && (
        <p className="blog-bin-note">
          Deleted posts are off the website. Restore one to bring it back just as it was – after {BIN_DAYS} days it’s deleted for good.
        </p>
      )}

      {error && (
        <p className="blog-field-error mb-3" role="alert">
          {error}
        </p>
      )}

      {posts === null ? (
        <div className="dash-card dash-empty">
          <p className="dash-card-note">Loading…</p>
        </div>
      ) : !viewPosts.length ? (
        <div className="dash-card dash-empty">
          {view === 'bin' ? (
            <>
              <Trash2 className="dash-empty-icon" aria-hidden="true" strokeWidth={1.5} />
              <p className="dash-empty-title">The Recycle bin is empty</p>
              <p className="dash-empty-text">Deleted posts stay here for {BIN_DAYS} days, so you can restore them.</p>
            </>
          ) : (
            <>
              <PenLine className="dash-empty-icon" aria-hidden="true" strokeWidth={1.5} />
              <p className="dash-empty-title">No posts yet</p>
              <p className="dash-empty-text">No posts yet – click ‘New post’ to write the first one.</p>
            </>
          )}
        </div>
      ) : !shown.length ? (
        <div className="dash-card dash-empty">
          <p className="dash-empty-title">Nothing matches</p>
          <button type="button" className="dash-button dash-button-secondary dash-button-small" onClick={clearFilters}>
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
                {view === 'bin' ? (
                  <>
                    <th scope="col">Deleted</th>
                    <th scope="col">Deleted for good on</th>
                  </>
                ) : (
                  <>
                    <th scope="col">Published</th>
                    <th scope="col">Last edited</th>
                  </>
                )}
                <th scope="col" className="blog-admin-actions-heading">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const status = displayStatus(p)
                return (
                  <tr key={p.id}>
                    <td className="dash-table-name-cell">
                      {/* long titles / addresses are cut with "…" - the whole text on hover */}
                      {view === 'bin' ? (
                        <span className="dash-row-name" title={p.title}>
                          {p.title || 'Untitled draft'}
                        </span>
                      ) : (
                        <Link href={`/dashboard/blogs/${p.id}`} className="dash-row-name" title={p.title}>
                          {p.title || 'Untitled draft'}
                        </Link>
                      )}
                      <span className="blog-admin-slug" title={`/blog/${p.slug}`}>
                        /blog/{p.slug}
                      </span>
                    </td>
                    <td data-label="Status">
                      <span className="blog-status-pill" data-status={status}>
                        {STATUS_LABELS[status]}
                      </span>
                    </td>
                    {view === 'bin' ? (
                      <>
                        <td data-label="Deleted">
                          <time dateTime={p.deleted_at} title={new Date(p.deleted_at).toLocaleString('en-IN')}>
                            {timeAgo(p.deleted_at)}
                          </time>
                        </td>
                        <td data-label="Deleted for good on">{formatPostDate(purgeDate(p.deleted_at).toISOString())}</td>
                      </>
                    ) : (
                      <>
                        <td data-label="Published">
                          {status === 'draft' ? 'Not yet' : status === 'scheduled' ? `Scheduled · ${formatPostDate(p.published_at)}` : formatPostDate(p.published_at)}
                        </td>
                        <td data-label="Last edited">
                          <time dateTime={p.updated_at} title={new Date(p.updated_at).toLocaleString('en-IN')}>
                            {timeAgo(p.updated_at)}
                          </time>
                        </td>
                      </>
                    )}
                    <td data-label="Actions">
                      {view === 'bin' ? (
                        <span className="blog-admin-actions">
                          <button
                            type="button"
                            className="dash-button dash-button-secondary dash-button-small"
                            disabled={working}
                            onClick={() => restore(p)}
                          >
                            <ArchiveRestore className="size-4" aria-hidden="true" /> Restore
                          </button>
                          <button
                            type="button"
                            className="dash-icon-button"
                            disabled={working}
                            onClick={() => setConfirm({ kind: 'forever', post: p })}
                            aria-label="Delete for good"
                            title="Delete for good"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </span>
                      ) : (
                        <span className="blog-admin-actions">
                          <Link href={`/dashboard/blogs/${p.id}`} className="dash-icon-button" aria-label={`Edit ${p.title || 'draft'}`} title="Edit">
                            <PenLine className="size-4" aria-hidden="true" />
                          </Link>
                          <Link href={`/dashboard/blogs/${p.id}/preview`} className="dash-icon-button" aria-label="Preview" title="Preview">
                            <Eye className="size-4" aria-hidden="true" />
                          </Link>
                          {/* live → the real page; draft / scheduled → the same page inside the website, before publishing */}
                          <a
                            href={status === 'published' ? `/blog/${p.slug}` : `/blog/preview/${p.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dash-icon-button"
                            aria-label={status === 'published' ? 'View on site' : 'View on site (preview - not published yet)'}
                            title={status === 'published' ? 'View on site' : 'View on site – not published yet'}
                          >
                            <ExternalLink className="size-4" aria-hidden="true" />
                          </a>
                          <button type="button" className="dash-icon-button" onClick={() => setConfirm({ kind: 'bin', post: p })} aria-label="Delete" title="Delete">
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={confirm?.kind === 'bin'}
        title="Move to the Recycle bin?"
        message={
          confirm?.post?.status === 'published'
            ? `“${confirm.post.title || 'This post'}” will disappear from the website. You can restore it from the Recycle bin for ${BIN_DAYS} days.`
            : `You can restore it from the Recycle bin for ${BIN_DAYS} days.`
        }
        confirmLabel="Delete"
        danger
        busy={working}
        onConfirm={runConfirmed}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm?.kind === 'forever'}
        title="Delete for good?"
        message={`“${confirm?.post?.title || 'This post'}” will be deleted for good. This can’t be undone.`}
        confirmLabel="Delete for good"
        danger
        busy={working}
        onConfirm={runConfirmed}
        onClose={() => setConfirm(null)}
      />
      <TemplateDialog open={choosing} busy={creating} error={createError} onChoose={newPost} onClose={() => setChoosing(false)} />
      <DoneDialog done={done} onClose={() => setDone(null)} />
    </div>
  )
}
