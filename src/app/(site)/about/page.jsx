import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { About } from '@/views/About.jsx'

export const metadata = routeMetadata('/about')

export default function Page() {
  return (
    <>
      <JsonLd path="/about" />
      <About />
    </>
  )
}
