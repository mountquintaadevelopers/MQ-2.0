'use client'

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { BlogEditorBar } from '../components/dashboard/blog/BlogEditorBar.jsx'
import { AddBlockButton, BlockEditor, BlockToolbar } from '../components/dashboard/blog/BlockEditor.jsx'
import { FaqEditor } from '../components/dashboard/blog/FaqEditor.jsx'
import { SeoPanel } from '../components/dashboard/blog/SeoPanel.jsx'
import { ConfirmDialog, DoneDialog, ImportDialog, ScheduleDialog } from '../components/dashboard/blog/BlogDialogs.jsx'
import { VIEW_ON_SITE_KEY } from '../components/blog/BlogSitePreview.jsx'
import { deletePost, savePost } from '../lib/blogActions.js'
import { BIN_DAYS, displayStatus, newBlock, slugify } from '../lib/blogSeo.js'

/**
 * /dashboard/blogs/<id> - the blog editor (SEO writers only).
 *  • Drafts save themselves 2.5 s after typing stops; a live post changes on the site only with "Update".
 *  • Every save sends the updated_at the editor loaded: if someone else saved in between, the save is refused
 *    and "Someone else updated this post" offers a Reload.
 *  • Leaving with unsaved changes asks first (links, ← Blogs, closing the tab).
 *  • Preview shows the current text: a draft is saved first; a live post's unsaved changes are handed to the
 *    preview in this tab (sessionStorage) and come back when you return to the editor.
 *  • After each action a ✓ popup with one "Done" button.
 */
const AUTOSAVE_MS = 2500
const draftKey = (id) => `mq_blog_unsaved_${id}`

let keyCounter = 0
const withKey = (block) => ({ ...block, _key: `b${++keyCounter}` })

/** Database row → editor state (nulls become empty strings, blocks get a React key). */
function toEditor(row) {
  return {
    id: row.id,
    slug: row.slug || '',
    title: row.title || '',
    excerpt: row.excerpt || '',
    category: row.category || '',
    tags: row.tags || [],
    featured: !!row.featured,
    author_name: row.author_name || '',
    cover_image_url: row.cover_image_url || '',
    cover_image_alt: row.cover_image_alt || '',
    meta_title: row.meta_title || '',
    meta_description: row.meta_description || '',
    main_keyword: row.main_keyword || '',
    content: (row.content || []).map(withKey),
    faqs: row.faqs || [],
    syndication: row.syndication || [], // "Also published on" (Quora, Medium…)
    published_at: row.published_at || null,
  }
}

/** Editor state → what is saved (without React keys). */
const toPayload = (post) => ({ ...post, content: post.content.map(({ _key, ...block }) => block) })

const formatWhen = (iso) =>
  new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso))

export function BlogEditor({ initialPost }) {
  const router = useRouter()
  const id = initialPost.id
  const template = initialPost.template || 'standard' // chosen at "New post"; it never changes
  const [post, setPost] = useState(() => toEditor(initialPost))
  const [meta, setMeta] = useState({ status: initialPost.status, published_at: initialPost.published_at, updated_at: initialPost.updated_at })
  const [savedSnapshot, setSavedSnapshot] = useState(() => JSON.stringify(toPayload(toEditor(initialPost))))
  const [saveState, setSaveState] = useState('saved')
  const [busy, setBusy] = useState(false)
  const [slugTouched, setSlugTouched] = useState(!initialPost.slug.startsWith('draft-'))
  const [slugError, setSlugError] = useState('')
  const [slugSuggestion, setSlugSuggestion] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [notice, setNotice] = useState('') // a message under the bar ("Before publishing, add…")
  const [done, setDone] = useState(null) // the ✓ popup
  const [confirm, setConfirm] = useState(null) // 'delete' | 'unpublish' | { leaveTo }
  const [conflict, setConflict] = useState(false)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleError, setScheduleError] = useState('')
  const [importOpen, setImportOpen] = useState(false)

  const updatedAt = useRef(initialPost.updated_at)
  const inflight = useRef(null)
  const allowLeave = useRef(false)
  const postRef = useRef(post)
  postRef.current = post

  const status = displayStatus(meta)
  const live = meta.status === 'published'
  const payloadJson = useMemo(() => JSON.stringify(toPayload(post)), [post])
  const dirty = payloadJson !== savedSnapshot

  // Unsaved changes of a live post handed over from the preview (same tab) come back here
  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(draftKey(id)) || 'null')
      if (stored?.base === initialPost.updated_at) setPost((p) => ({ ...toEditor({ ...initialPost, ...stored.post }), id: p.id }))
      else sessionStorage.removeItem(draftKey(id))
    } catch {
      /* storage unavailable */
    }
  }, [id, initialPost])

  // "Saved" ↔ "Unsaved changes" as the text changes (a save in progress keeps "Saving…")
  useEffect(() => {
    setSaveState((s) => (s === 'saving' ? s : dirty ? 'dirty' : 'saved'))
  }, [dirty])

  /** One save at a time; returns the server's answer. */
  const save = useCallback(
    async (mode, { publishAt } = {}) => {
      if (inflight.current) await inflight.current.catch(() => {})
      const payload = toPayload(postRef.current)
      const sent = JSON.stringify(payload)
      setSaveState('saving')
      const request = savePost(id, payload, { mode, expectedUpdatedAt: updatedAt.current, publishAt })
      inflight.current = request
      let result
      try {
        result = await request
      } catch {
        result = { ok: false, error: 'failed', message: 'Couldn’t reach the server – check the connection and try again.' }
      } finally {
        inflight.current = null
      }

      if (!result.ok) {
        setSaveState('error')
        if (result.error === 'conflict') setConflict(true)
        else if (result.error === 'slug') {
          setSlugError(result.message)
          setSlugSuggestion(result.suggestion || '')
          if (mode !== 'draft') setNotice(result.message)
        } else if (result.error === 'schedule') setScheduleError(result.message)
        else setNotice(result.message || 'Couldn’t save – please try again.')
        return result
      }

      updatedAt.current = result.post.updated_at
      setMeta({ status: result.post.status, published_at: result.post.published_at, updated_at: result.post.updated_at })
      setPost((p) => ({ ...p, published_at: result.post.published_at }))
      // the text as it was sent counts as saved (typing during the save stays "unsaved")
      const snapshot = JSON.stringify({ ...JSON.parse(sent), published_at: result.post.published_at })
      setSavedSnapshot(snapshot)
      setSlugError(result.slugMessage || '')
      setSlugSuggestion(result.suggestion || '')
      // typed something while it was saving? then it's still "Unsaved changes"
      setSaveState(JSON.stringify({ ...toPayload(postRef.current), published_at: result.post.published_at }) === snapshot ? 'saved' : 'dirty')
      try {
        sessionStorage.removeItem(draftKey(id))
      } catch {
        /* ignore */
      }
      return result
    },
    [id]
  )

  // Drafts save themselves when typing stops
  useEffect(() => {
    if (live || !dirty || conflict) return
    const timer = setTimeout(() => save('draft'), AUTOSAVE_MS)
    return () => clearTimeout(timer)
  }, [payloadJson, live, dirty, conflict, save])

  // Warn before leaving with unsaved changes: closing the tab, and any link on the page
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e) => {
      if (allowLeave.current) return
      e.preventDefault()
      e.returnValue = ''
    }
    const onClick = (e) => {
      const link = e.target.closest?.('a[href]')
      if (!link || link.target === '_blank' || e.defaultPrevented || e.metaKey || e.ctrlKey || allowLeave.current) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      e.preventDefault()
      setConfirm({ leaveTo: url.pathname + url.search })
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty])

  const leave = (to) => {
    allowLeave.current = true
    router.push(to)
  }

  /* ── Changing the post ── */

  const change = (changes) => setPost((p) => ({ ...p, ...changes }))
  const changeTitle = (title) => setPost((p) => ({ ...p, title, ...(!slugTouched && !live ? { slug: slugify(title) || p.slug } : {}) }))
  const changeSlug = (slug) => {
    setSlugTouched(true)
    setSlugError('')
    setSlugSuggestion('')
    change({ slug })
  }
  const setBlocks = (fn) => setPost((p) => ({ ...p, content: fn(p.content) }))
  /** A new block at a position ("+ Add block" between blocks). */
  const addBlockAt = (at, type) => {
    setBlocks((blocks) => [...blocks.slice(0, at), withKey(newBlock(type)), ...blocks.slice(at)])
    setActiveIndex(at)
  }
  /** The top "+ ADD" bar: after the block being worked on (or at the end). */
  const addBlock = (type) => addBlockAt(activeIndex >= 0 && activeIndex < post.content.length ? activeIndex + 1 : post.content.length, type)
  const moveBlock = (i, step) =>
    setBlocks((blocks) => {
      const next = [...blocks]
      const [block] = next.splice(i, 1)
      next.splice(i + step, 0, block)
      setActiveIndex(i + step)
      return next
    })

  const importPost = (imported) => {
    setPost((p) => ({
      ...p,
      ...imported,
      // the HTML templates carry no address: make one from the title, unless the writer already chose one
      slug: live ? p.slug : imported.slug || (imported.slug === undefined && !slugTouched && slugify(imported.title)) || p.slug,
      content: imported.content.map(withKey),
      published_at: p.published_at,
    }))
    if (imported.slug && !live) setSlugTouched(true)
  }

  /* ── Actions ── */

  const run = async (fn) => {
    setBusy(true)
    setNotice('')
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }
  const viewHref = (slug) => `/blog/${slug}`

  const publishNow = () =>
    run(async () => {
      const r = await save('publish')
      if (r.ok) setDone({ title: 'Your blog is live 🎉', message: 'It’s on the website now.', viewHref: viewHref(r.post.slug) })
    })
  const schedule = (at) =>
    run(async () => {
      setScheduleError('')
      const r = await save('schedule', { publishAt: at })
      if (r.ok) {
        setScheduleOpen(false)
        setDone({ title: 'Your post is scheduled', message: `It goes live on ${formatWhen(r.post.published_at)}.` })
      }
    })
  const update = () =>
    run(async () => {
      const r = await save('update', { publishAt: post.published_at })
      if (r.ok) {
        const isLive = new Date(r.post.published_at).getTime() <= Date.now()
        setDone({ title: 'Your blog is updated', message: isLive ? 'The website shows the new version now.' : `It goes live on ${formatWhen(r.post.published_at)}.`, viewHref: isLive ? viewHref(r.post.slug) : null })
      }
    })
  const unpublish = () =>
    run(async () => {
      setConfirm(null)
      const r = await save('unpublish')
      if (r.ok) setDone({ title: 'Moved back to draft', message: 'It’s no longer on the website.' })
    })
  const remove = () =>
    run(async () => {
      const r = await deletePost(id)
      setConfirm(null)
      if (!r.ok) return setNotice(r.message || 'Couldn’t delete the post.')
      allowLeave.current = true
      setDone({
        title: 'Moved to the Recycle bin',
        message: `You can restore it from the Recycle bin for ${BIN_DAYS} days.`,
        afterDone: '/dashboard/blogs',
      })
    })
  /**
   * "View on site": the post inside the real website, in a new tab. The tab is opened at once (a tab opened
   * after waiting for a save would be blocked as a pop-up), then pointed at /blog/preview/<id> once a draft is
   * saved. A live post's unsaved changes go along in localStorage (shared with the new tab).
   */
  const viewOnSite = () => {
    const tab = window.open('about:blank', '_blank')
    run(async () => {
      if (!live && dirty) {
        const r = await save('draft')
        if (!r.ok && r.error !== 'slug') {
          tab?.close()
          return
        }
      }
      try {
        if (live && dirty) localStorage.setItem(VIEW_ON_SITE_KEY(id), JSON.stringify({ base: updatedAt.current, post: toPayload(postRef.current) }))
        else localStorage.removeItem(VIEW_ON_SITE_KEY(id))
      } catch {
        /* storage unavailable - the saved version is shown */
      }
      const url = `/blog/preview/${id}`
      if (tab) tab.location.href = url
      else window.open(url, '_blank') // the browser blocked the early tab - try once more
    })
  }

  const preview = () =>
    run(async () => {
      if (!live && dirty) {
        const r = await save('draft')
        if (!r.ok && r.error !== 'slug') return
      }
      try {
        if (live && dirty) sessionStorage.setItem(draftKey(id), JSON.stringify({ base: updatedAt.current, post: toPayload(postRef.current) }))
      } catch {
        /* storage unavailable - the preview shows the saved version */
      }
      leave(`/dashboard/blogs/${id}/preview`)
    })

  return (
    <div className="blog-editor">
      <BlogEditorBar
        status={status}
        template={template}
        saveState={saveState}
        busy={busy}
        onBack={() => (dirty ? setConfirm({ leaveTo: '/dashboard/blogs' }) : leave('/dashboard/blogs'))}
        onImport={() => setImportOpen(true)}
        onPreview={preview}
        onViewSite={viewOnSite}
        onDelete={() => setConfirm('delete')}
        onSaveDraft={() => run(() => save('draft'))}
        onPublish={publishNow}
        onSchedule={() => {
          setScheduleError('')
          setScheduleOpen(true)
        }}
        onUpdate={update}
        onUnpublish={() => setConfirm('unpublish')}
      />
      {notice && (
        <div className="blog-editor-alert" role="alert">
          <p>{notice}</p>
          <button type="button" className="dash-icon-button" onClick={() => setNotice('')} aria-label="Dismiss">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <BlockToolbar onAdd={addBlock} />

      <div className="blog-editor-grid">
        <div className="blog-editor-main">
          {/* the title and excerpt as they read in the post - large, no boxes */}
          <section className="blog-doc-head" aria-label="Title and excerpt">
            <input className="blog-doc-title" value={post.title} onChange={(e) => changeTitle(e.target.value)} placeholder="Untitled post" aria-label="Post title" />
            <textarea
              className="blog-doc-excerpt"
              rows={1}
              value={post.excerpt}
              onChange={(e) => change({ excerpt: e.target.value })}
              placeholder="Excerpt – 1–2 sentences for the blog list and under the title"
              aria-label="Excerpt"
            />
          </section>

          {/* the blocks, with "+ Add block" before, between and after them */}
          <section className="blog-doc-blocks" aria-label="Content">
            {!post.content.length && <p className="blog-doc-empty">Start writing – add your first block.</p>}
            <AddBlockButton onAdd={(type) => addBlockAt(0, type)} />
            {post.content.map((block, i) => (
              <Fragment key={block._key}>
                <BlockEditor
                  block={block}
                  index={i}
                  total={post.content.length}
                  active={i === activeIndex}
                  postId={id}
                  onFocus={() => setActiveIndex(i)}
                  onChange={(next) => setBlocks((blocks) => blocks.map((b, n) => (n === i ? { ...next, _key: b._key } : b)))}
                  onMove={(step) => moveBlock(i, step)}
                  onDuplicate={() => {
                    setBlocks((blocks) => [...blocks.slice(0, i + 1), withKey(JSON.parse(JSON.stringify(toPayload({ content: [block] }).content[0]))), ...blocks.slice(i + 1)])
                    setActiveIndex(i + 1)
                  }}
                  onRemove={() => {
                    setBlocks((blocks) => blocks.filter((_, n) => n !== i))
                    setActiveIndex(-1)
                  }}
                />
                <AddBlockButton onAdd={(type) => addBlockAt(i + 1, type)} />
              </Fragment>
            ))}
          </section>

          <FaqEditor
            faqs={post.faqs}
            onChange={(faqs) => change({ faqs })}
            where={template === 'llm-structure' ? 'just before “The bottom line”' : undefined}
          />
        </div>

        <SeoPanel
          post={post}
          live={live}
          slugTouched={slugTouched}
          slugError={slugError}
          slugSuggestion={slugSuggestion}
          onChange={change}
          onSlugChange={changeSlug}
        />
      </div>

      <ConfirmDialog
        open={confirm === 'delete'}
        title="Move to the Recycle bin?"
        message={
          live
            ? `“${post.title || 'This post'}” will disappear from the website. You can restore it from the Recycle bin for ${BIN_DAYS} days.`
            : `You can restore it from the Recycle bin for ${BIN_DAYS} days.`
        }
        confirmLabel="Delete"
        danger
        busy={busy}
        onConfirm={remove}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'unpublish'}
        title="Unpublish this post?"
        message={`“${post.title || 'This post'}” will disappear from the website and go back to drafts.`}
        confirmLabel="Unpublish"
        busy={busy}
        onConfirm={unpublish}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={!!confirm?.leaveTo}
        title="Leave without saving?"
        message="Your latest changes haven’t been saved."
        confirmLabel="Leave"
        onConfirm={() => leave(confirm.leaveTo)}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={conflict}
        title="Someone else updated this post"
        message="Reload to see their changes. (Your unsaved changes on this page will be lost.)"
        confirmLabel="Reload"
        onConfirm={() => {
          allowLeave.current = true
          window.location.reload()
        }}
        onClose={() => setConflict(false)}
      />
      <ScheduleDialog open={scheduleOpen} busy={busy} error={scheduleError} onSchedule={schedule} onClose={() => setScheduleOpen(false)} />
      <ImportDialog open={importOpen} template={template} onImport={importPost} onClose={() => setImportOpen(false)} />
      <DoneDialog
        done={done}
        onClose={() => {
          const to = done?.afterDone
          setDone(null)
          if (to) leave(to)
        }}
      />
    </div>
  )
}
