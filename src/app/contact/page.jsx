import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { Contact } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/contact')

export default function Page() {
  return (
    <>
      <JsonLd path="/contact" />
      <Contact />
    </>
  )
}
