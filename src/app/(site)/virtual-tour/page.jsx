import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { VirtualTourPage } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/virtual-tour')

export default function Page() {
  return (
    <>
      <JsonLd path="/virtual-tour" />
      <VirtualTourPage />
    </>
  )
}
