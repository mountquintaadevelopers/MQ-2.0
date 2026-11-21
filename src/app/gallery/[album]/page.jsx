import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { GalleryAlbum } from '@/views/Gallery.jsx'
import { galleryPage } from '@/data/config.js'

/** One prerendered page per album (/gallery/<slug>); any other slug is a 404. */
export const dynamicParams = false
export function generateStaticParams() {
  return galleryPage.albums.map((a) => ({ album: a.slug }))
}

export async function generateMetadata({ params }) {
  const { album } = await params
  return routeMetadata(`/gallery/${album}`)
}

export default async function Page({ params }) {
  const { album } = await params
  return (
    <>
      <JsonLd path={`/gallery/${album}`} />
      <GalleryAlbum slug={album} />
    </>
  )
}
