import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { AmenitiesPage } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/amenities')

export default function Page() {
  return (
    <>
      <JsonLd path="/amenities" />
      <AmenitiesPage />
    </>
  )
}
