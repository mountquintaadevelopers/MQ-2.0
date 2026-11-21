import { useRef, useState } from 'react'
import { ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react'
import { createSupabaseBrowser } from '../../../lib/supabaseBrowser.js'
import { imageToWebp } from '../../../lib/imageToWebp.js'

/**
 * Cover / image-block picture: click or drag a file in → shrunk in the browser (WebP under 200 KB,
 * lib/imageToWebp.js) → uploaded to the "blog-images" bucket → its public address is saved in the post.
 * With a picture: Replace and Remove (the file itself stays in storage, so a live post keeps working until
 * "Update"). The alt text / caption / credit fields are drawn by the parent.
 *
 *   <ImageUpload postId={id} value={src} onChange={setSrc} />
 */
const UPLOAD_ERRORS = {
  'Payload too large': 'The picture is still too big (over 5 MB) – try a smaller one.',
}

export function ImageUpload({ postId, value, onChange, label = 'Image' }) {
  const input = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  async function upload(file) {
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const { blob, type } = await imageToWebp(file)
      const ext = type === 'image/webp' ? 'webp' : 'jpg'
      const name = (file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'image').slice(0, 50)
      const path = `${postId}/${Date.now()}-${name}.${ext}`
      const supabase = createSupabaseBrowser()
      const { error: uploadError } = await supabase.storage.from('blog-images').upload(path, blob, { contentType: type, cacheControl: '31536000', upsert: false })
      if (uploadError) throw new Error(UPLOAD_ERRORS[uploadError.message] || `Upload failed: ${uploadError.message}`)
      onChange(supabase.storage.from('blog-images').getPublicUrl(path).data.publicUrl)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  const fileInput = (
    <input ref={input} type="file" accept="image/webp,image/jpeg,image/png,image/avif,image/gif" hidden onChange={(e) => upload(e.target.files?.[0])} />
  )

  if (value) {
    return (
      <div className="blog-image-picked">
        {fileInput}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={value} alt="" className="blog-image-preview" />
        <div className="blog-image-actions">
          <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="size-4" aria-hidden="true" />} Replace
          </button>
          <button type="button" className="dash-button dash-button-secondary dash-button-small" disabled={busy} onClick={() => onChange('')}>
            <Trash2 className="size-4" aria-hidden="true" /> Remove
          </button>
        </div>
        {error && <p className="blog-field-error">{error}</p>}
      </div>
    )
  }

  return (
    <div>
      {fileInput}
      <button
        type="button"
        className="blog-dropzone"
        data-dragging={dragging || undefined}
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          upload(e.dataTransfer.files?.[0])
        }}
        aria-label={`${label}: choose or drop a picture`}
      >
        {busy ? <Loader2 className="size-6 animate-spin" aria-hidden="true" /> : <ImagePlus className="size-6" aria-hidden="true" strokeWidth={1.5} />}
        <span>{busy ? 'Shrinking and uploading…' : 'Click or drag a picture here'}</span>
        <span className="blog-dropzone-hint">WebP, JPEG, PNG, AVIF or GIF – made smaller automatically</span>
      </button>
      {error && <p className="blog-field-error">{error}</p>}
    </div>
  )
}
