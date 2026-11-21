import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import Home from '@/views/Home.jsx'

export const metadata = routeMetadata('/')

export default function Page() {
  return (
    <>
      <JsonLd path="/" />
      <Home />
    </>
  )
}
