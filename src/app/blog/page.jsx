import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { Blog } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/blog')

export default function Page() {
  return (
    <>
      <JsonLd path="/blog" />
      <Blog />
    </>
  )
}
