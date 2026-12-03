import { useState } from 'react'
import { Check, Lock, X } from 'lucide-react'
import { DashSelect } from '../DashSelect.jsx'
import { ImageUpload } from './ImageUpload.jsx'
import { blog, site } from '../../../data/config.js'
import {
  MAX_SYNDICATION_LINKS,
  SYNDICATION_PLATFORMS,
  countWords,
  detectPlatform,
  effectiveMetaDescription,
  effectiveMetaTitle,
  readMinutes,
  scoreTone,
  seoChecks,
  slugProblem,
  syndicationLabel,
  syndicationUrl,
} from '../../../lib/blogSeo.js'

/**
 * The editor's side panel: address (slug), meta title / description with counters and a Google preview,
 * main keyword, tags, category, Featured, cover image + alt, author, publish date, read time and words,
 * and - last - the SEO score with its checklist (it only warns - lib/blogSeo.js).
 *
 * slugTouched: the address was typed by hand (until then it follows the title).
 * slugError / slugSuggestion: from the last save (lib/blogActions.js).
 */
function Counter({ length, max }) {
  return (
    <span className="blog-counter" data-over={length > max || undefined}>
      {length}/{max}
    </span>
  )
}

function TagsInput({ tags, onChange }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const tag = draft.trim().replace(/,$/, '')
    if (tag && !tags.includes(tag)) onChange([...tags, tag])
    setDraft('')
  }
  return (
    <div className="blog-tags">
      {tags.map((tag) => (
        <span key={tag} className="blog-tag-chip">
          {tag}
          <button type="button" onClick={() => onChange(tags.filter((t) => t !== tag))} aria-label={`Remove tag ${tag}`}>
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
      <input
        className="blog-tags-input"
        value={draft}
        placeholder={tags.length ? '' : 'Type a tag, then Enter'}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            add()
          } else if (e.key === 'Backspace' && !draft && tags.length) onChange(tags.slice(0, -1))
        }}
        onBlur={add}
        aria-label="Tags"
      />
    </div>
  )
}

/**
 * "Also published on": the post's copies on other platforms. Paste a link and its platform is picked by itself
 * (it can be changed). Only https links count. Saved with the post (Save draft / Update), shown at the end of the
 * post and given to Google as the post's other addresses.
 */
function SyndicationLinks({ links, onChange }) {
  const set = (i, changes) => onChange(links.map((l, n) => (n === i ? { ...l, ...changes } : l)))
  return (
    <div className="blog-field">
      <span className="blog-field-label">Also published on</span>
      <p className="blog-field-hint">Post here first. On each platform, link back to this post (or set it as the canonical), then paste the link here.</p>
      {links.map((link, i) => {
        const bad = link.url.trim() && !syndicationUrl(link.url)
        return (
          <div key={i} className="blog-syndication-row">
            <DashSelect
              label="Platform"
              value={link.platform}
              options={SYNDICATION_PLATFORMS.map((p) => ({ value: p.value, label: p.label }))}
              onChange={(platform) => set(i, { platform })}
            />
            <input
              className="dash-input"
              value={link.url}
              placeholder="https://…"
              aria-label={`${syndicationLabel(link.platform)} link`}
              aria-invalid={bad || undefined}
              onChange={(e) => {
                const url = e.target.value
                const detected = detectPlatform(url)
                set(i, { url, ...(detected && detected !== 'other' ? { platform: detected } : {}) })
              }}
            />
            <button type="button" className="dash-icon-button" onClick={() => onChange(links.filter((_, n) => n !== i))} aria-label="Remove this link">
              <X className="size-4" aria-hidden="true" />
            </button>
            {bad && <span className="blog-field-error blog-syndication-error">Use the full secure address, starting with https://</span>}
          </div>
        )
      })}
      {links.length < MAX_SYNDICATION_LINKS && (
        <button type="button" className="dash-text-button justify-self-start" onClick={() => onChange([...links, { platform: 'medium', url: '' }])}>
          + Add a link
        </button>
      )}
    </div>
  )
}

/** ISO → "YYYY-MM-DDTHH:MM" in the browser's time, for <input type="datetime-local">. */
const toLocalInput = (iso) => {
  if (!iso) return ''
  const d = new Date(iso)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function SeoPanel({ post, live, slugTouched, slugError, slugSuggestion, onChange, onSlugChange }) {
  const checks = seoChecks(post)
  const done = checks.filter((c) => c.done).length
  const tone = scoreTone(done, checks.length)
  const words = countWords(post.content)
  const metaTitle = effectiveMetaTitle(post)
  const metaDescription = effectiveMetaDescription(post)
  const localSlugProblem = !live && post.slug ? slugProblem(post.slug) : null
  const host = site.url.replace(/^https?:\/\//, '')

  return (
    <aside className="blog-seo-panel" aria-label="SEO and settings">
      <div className="blog-seo-fields">
        <label className="blog-field">
          <span className="blog-field-label">
            Address (slug)
            {live && (
              <span className="blog-locked">
                <Lock className="size-3" aria-hidden="true" /> Locked – the post is live
              </span>
            )}
          </span>
          <span className="blog-slug-input">
            <span className="blog-slug-prefix">/blog/</span>
            <input
              className="dash-input"
              value={post.slug}
              disabled={live}
              onChange={(e) => onSlugChange(e.target.value.toLowerCase().replace(/\s+/g, '-'))}
              aria-label="Address (slug)"
            />
          </span>
          {!live && !slugTouched && <span className="blog-field-hint">Made from the title until you change it.</span>}
          {(localSlugProblem || slugError) && <span className="blog-field-error">{localSlugProblem || slugError}</span>}
          {slugSuggestion && !live && (
            <button type="button" className="dash-text-button justify-self-start" onClick={() => onSlugChange(slugSuggestion)}>
              Use “{slugSuggestion}”
            </button>
          )}
        </label>

        <label className="blog-field">
          <span className="blog-field-label">
            Meta title <Counter length={metaTitle.length} max={60} />
          </span>
          <input className="dash-input" value={post.meta_title} placeholder={post.title || 'The title is used when empty'} onChange={(e) => onChange({ meta_title: e.target.value })} />
        </label>
        <label className="blog-field">
          <span className="blog-field-label">
            Meta description <Counter length={metaDescription.length} max={160} />
          </span>
          <textarea
            className="dash-textarea"
            rows={3}
            value={post.meta_description}
            placeholder={post.excerpt || 'The excerpt is used when empty'}
            onChange={(e) => onChange({ meta_description: e.target.value })}
          />
        </label>

        <div className="blog-google-preview" aria-label="Google preview">
          <p className="blog-google-url">
            {host} › blog › {post.slug || '…'}
          </p>
          <p className="blog-google-title">{metaTitle || 'Post title'}</p>
          <p className="blog-google-description">{metaDescription || 'The meta description shows here.'}</p>
        </div>

        <label className="blog-field">
          <span className="blog-field-label">Main keyword</span>
          <input className="dash-input" value={post.main_keyword} placeholder="e.g. farmland near Hosur" onChange={(e) => onChange({ main_keyword: e.target.value })} />
        </label>

        <div className="blog-field">
          <span className="blog-field-label">Tags (Enter after each)</span>
          <TagsInput tags={post.tags} onChange={(tags) => onChange({ tags })} />
        </div>

        <div className="blog-field">
          <span className="blog-field-label">Category</span>
          <DashSelect
            label="Category"
            className="w-full"
            value={post.category || ''}
            options={[{ value: '', label: 'Choose a category' }, ...blog.categories.map((c) => ({ value: c.value, label: c.label }))]}
            onChange={(category) => onChange({ category })}
          />
        </div>

        <label className="blog-checkbox">
          <input type="checkbox" checked={post.featured} onChange={(e) => onChange({ featured: e.target.checked })} /> Featured (shows large at the top of the blog)
        </label>

        <div className="blog-field">
          <span className="blog-field-label">Cover image</span>
          <ImageUpload postId={post.id} label="Cover image" value={post.cover_image_url} onChange={(cover_image_url) => onChange({ cover_image_url })} />
          {post.cover_image_url && (
            <input
              className="dash-input mt-2"
              value={post.cover_image_alt}
              placeholder="Alt text – describe the image, include the keyword where it fits"
              onChange={(e) => onChange({ cover_image_alt: e.target.value })}
              aria-label="Cover image alt text"
            />
          )}
        </div>

        <label className="blog-field">
          <span className="blog-field-label">Author</span>
          <input className="dash-input" value={post.author_name} onChange={(e) => onChange({ author_name: e.target.value })} />
        </label>

        <label className="blog-field">
          <span className="blog-field-label">Publish date</span>
          {live ? (
            <input
              type="datetime-local"
              className="dash-input"
              value={toLocalInput(post.published_at)}
              onChange={(e) => e.target.value && onChange({ published_at: new Date(e.target.value).toISOString() })}
            />
          ) : (
            <span className="blog-field-hint">Set when you publish or schedule.</span>
          )}
        </label>

        <SyndicationLinks links={post.syndication || []} onChange={(syndication) => onChange({ syndication })} />

        <p className="blog-read-time">
          {readMinutes(words)} min read · {words} words
        </p>
      </div>

      {/* the SEO score and checklist - last in the panel */}
      <section className="blog-seo-score" data-tone={tone} aria-label="SEO checks">
        <p className="blog-seo-score-value">
          {done} of {checks.length} checks
        </p>
        <ul className="blog-checklist">
          {checks.map((check) => (
            <li key={check.key} data-done={check.done || undefined}>
              {check.done ? <Check className="size-4 shrink-0" aria-label="Done" /> : <X className="size-4 shrink-0" aria-label="Not yet" />}
              {check.label}
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}
