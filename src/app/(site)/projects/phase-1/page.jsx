import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { Phase1 } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/projects/phase-1')

export default function Page() {
  return (
    <>
      <JsonLd path="/projects/phase-1" />
      <Phase1 />
    </>
  )
}
