import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { blogCategory, site } from '@/data/config.js'
import { getPublishedPost } from '@/lib/blogPosts.js'

/**
 * /blog/<slug>/share-image - the 1200×630 picture WhatsApp, LinkedIn, X and Google show for a post that has
 * no cover photo: the title on the site's warm off-white, a bar in the post's category colour, and the logo.
 * (A post with a cover uses the cover itself - see generateMetadata in ../page.jsx.)
 */
export const revalidate = 86400 // a day; saving the post refreshes it at once (blogActions.js)

export async function GET(_request, { params }) {
  const { slug } = await params
  const post = await getPublishedPost(slug)
  if (!post) return new Response('Not found', { status: 404 })

  // the site's own font (Poppins) and logo - each path written out, so only these three files ship with the route
  const [semibold, regular, logo] = await Promise.all([
    readFile(path.join(process.cwd(), 'node_modules/@fontsource/poppins/files/poppins-latin-600-normal.woff')),
    readFile(path.join(process.cwd(), 'node_modules/@fontsource/poppins/files/poppins-latin-400-normal.woff')),
    readFile(path.join(process.cwd(), 'public/images/brand/mq-logo.png')),
  ])
  const category = blogCategory(post.category)
  const color = category?.color || '#426001'
  const title = post.title.length > 110 ? `${post.title.slice(0, 107)}…` : post.title

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#f3f0ea', fontFamily: 'Poppins' }}>
        <div style={{ display: 'flex', width: 24, height: '100%', background: color }} />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '64px 72px' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {category && (
              <div style={{ display: 'flex', fontSize: 26, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color }}>{category.label}</div>
            )}
            <div style={{ display: 'flex', marginTop: 24, fontSize: title.length > 70 ? 54 : 64, fontWeight: 600, lineHeight: 1.15, color: '#151514' }}>{title}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', fontSize: 26, color: '#5d5a54' }}>{site.url.replace(/^https?:\/\/(www\.)?/, '')}/blog</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/png;base64,${logo.toString('base64')}`} width={150} height={137} alt="" />
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Poppins', data: semibold, weight: 600, style: 'normal' },
        { name: 'Poppins', data: regular, weight: 400, style: 'normal' },
      ],
    }
  )
}
