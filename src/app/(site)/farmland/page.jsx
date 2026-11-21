import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { FarmlandHub } from '@/views/Pseo.jsx'
import { pseoHub } from '@/data/pseo/build.js'

/** /farmland - the hub of the pSEO pages (data/pseo): every area, place, route and search intent. */
export const metadata = routeMetadata('/farmland')

export default function Page() {
  return (
    <>
      <JsonLd path="/farmland" />
      <FarmlandHub hub={pseoHub} />
    </>
  )
}
