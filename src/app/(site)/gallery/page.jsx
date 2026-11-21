import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { Gallery } from '@/views/Gallery.jsx'

export const metadata = routeMetadata('/gallery')

export default function Page() {
  return (
    <>
      <JsonLd path="/gallery" />
      <Gallery />
    </>
  )
}
