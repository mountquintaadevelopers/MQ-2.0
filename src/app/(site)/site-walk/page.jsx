import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { SiteWalkPage } from '@/views/Pages.jsx'

/** /site-walk - the guided walk through Phase 1 (title, description and breadcrumb: pages['/site-walk'] in config.js). */
export const metadata = routeMetadata('/site-walk')

export default function Page() {
  return (
    <>
      <JsonLd path="/site-walk" />
      <SiteWalkPage />
    </>
  )
}
