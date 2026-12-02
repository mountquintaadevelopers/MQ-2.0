import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { pricing } from '../data/config.js'

/**
 * Share images for the pSEO pages (src/app/farmland…/opengraph-image.jsx) - what WhatsApp, Facebook, X and
 * LinkedIn show when a page is shared: the real drone photo of the land, the page's own heading and one line
 * about the plots, with the logo. Built once at build time (static), then served as files.
 *
 * Saved as JPEG (about 100 KB): ImageResponse draws a PNG, which for a photo runs near 1 MB - too big for
 * WhatsApp to show a preview. Text is drawn by satori with the site's own Poppins (Latin + the ₹ sign).
 * SERVER ONLY.
 */
export const OG_SIZE = { width: 1200, height: 630 }
// "Rs", as in the meta titles: satori doesn't fall back to another font file for a missing glyph, and
// Poppins' Latin set has no ₹. The rate comes from config.js, like every other price on the site.
export const OG_LINE = `Managed farm plots from Rs ${pricing.pricePerSqft} per sq ft - near Veppanapalli, Krishnagiri`

let assets // loaded once per build
async function load() {
  if (assets) return assets
  const root = process.cwd()
  const font = (f) => readFile(join(root, 'node_modules/@fontsource/poppins/files', f))
  const [photo, wordmark, latin600, latin400] = await Promise.all([
    sharp(join(root, 'public/images/about/land-aerial-1600.webp')).resize(OG_SIZE.width, OG_SIZE.height, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer(),
    sharp(join(root, 'public/images/brand/mq-wordmark-light.png')).resize({ height: 44 }).png().toBuffer({ resolveWithObject: true }),
    font('poppins-latin-600-normal.woff'),
    font('poppins-latin-400-normal.woff'),
  ])
  assets = {
    photo: `data:image/jpeg;base64,${photo.toString('base64')}`,
    wordmark: { src: `data:image/png;base64,${wordmark.data.toString('base64')}`, width: wordmark.info.width, height: wordmark.info.height },
    fonts: [
      { name: 'Poppins', data: latin600, weight: 600, style: 'normal' },
      { name: 'Poppins', data: latin400, weight: 400, style: 'normal' },
    ],
  }
  return assets
}

/** The share image for one page, as a JPEG response. */
export async function ogImage({ title: heading, line = OG_LINE }) {
  const a = await load()
  const title = heading.replace(/₹\s?/g, 'Rs ') // "under ₹50 lakh" → "under Rs 50 lakh" (no ₹ glyph, see OG_LINE)
  const size = title.length > 46 ? 58 : 68
  const png = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', fontFamily: 'Poppins' }}>
        <img src={a.photo} width={OG_SIZE.width} height={OG_SIZE.height} style={{ position: 'absolute', top: 0, left: 0 }} alt="" />
        {/* dark at the foot for the words, clear at the top so the land shows */}
        <div
          style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            display: 'flex',
            background: 'linear-gradient(180deg, rgba(14,15,13,0.45) 0%, rgba(14,15,13,0.05) 30%, rgba(14,15,13,0.55) 58%, rgba(14,15,13,0.9) 100%)',
          }}
        />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px 64px 56px' }}>
          <img src={a.wordmark.src} width={a.wordmark.width} height={a.wordmark.height} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', width: 72, height: 6, borderRadius: 3, background: '#c5dc86', marginBottom: 26 }} />
            <div style={{ display: 'flex', fontSize: size, fontWeight: 600, lineHeight: 1.12, letterSpacing: -1.5, color: '#ffffff', maxWidth: 1000 }}>{title}</div>
            <div style={{ display: 'flex', marginTop: 20, fontSize: 30, fontWeight: 400, color: '#e6eed3' }}>{line}</div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: a.fonts }
  )
  const jpg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } })
}
