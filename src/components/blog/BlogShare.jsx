'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { LinkedInIcon, WhatsAppIcon, XIcon } from '../ui/BrandIcons.jsx'

/**
 * The end of a post: its tags, and share buttons - WhatsApp, LinkedIn, X and "Copy link".
 * url = the post's full address (site.url + /blog/<slug>).
 */
export function BlogShare({ url, title, tags = [] }) {
  const [copied, setCopied] = useState(false)
  const text = encodeURIComponent(title)
  const link = encodeURIComponent(url)
  const targets = [
    { label: 'WhatsApp', Icon: WhatsAppIcon, href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
    { label: 'LinkedIn', Icon: LinkedInIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}` },
    { label: 'X', Icon: XIcon, href: `https://twitter.com/intent/tweet?url=${link}&text=${text}` },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard blocked - nothing to do */
    }
  }

  return (
    <footer className="blog-post-footer">
      {tags.length > 0 && (
        <ul className="blog-post-tags" aria-label="Tags">
          {tags.map((tag) => (
            <li key={tag} className="blog-post-tag">
              #{tag}
            </li>
          ))}
        </ul>
      )}
      <div className="blog-share">
        <p className="blog-share-label">Share this article</p>
        <div className="blog-share-buttons">
          {targets.map(({ label, Icon, href }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="blog-share-button" aria-label={`Share on ${label}`} title={`Share on ${label}`}>
              <Icon className="size-[18px]" />
            </a>
          ))}
          <button type="button" className="blog-share-button" onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'} title={copied ? 'Link copied' : 'Copy link'}>
            {copied ? <Check className="size-[18px]" aria-hidden="true" /> : <Link2 className="size-[18px]" aria-hidden="true" />}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Link copied' : ''}
          </span>
        </div>
      </div>
    </footer>
  )
}
