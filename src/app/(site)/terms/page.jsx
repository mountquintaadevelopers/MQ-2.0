import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { Terms } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/terms')

export default function Page() {
  return (
    <>
      <JsonLd path="/terms" />
      <Terms />
    </>
  )
}
