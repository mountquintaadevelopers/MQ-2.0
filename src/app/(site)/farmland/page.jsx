import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { PseoPage } from '@/views/Pseo.jsx'
import { pseoHub } from '@/data/pseo/build.js'

/** /farmland - the hub of the pSEO pages (data/pseo): the landing page with its own headline and line. */
export const metadata = routeMetadata('/farmland')

export default function Page() {
  return (
    <>
      <JsonLd path="/farmland" />
      <PseoPage page={pseoHub} />
    </>
  )
}
