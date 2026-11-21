import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { ViewPlotsPage } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/view-plots')

export default function Page() {
  return (
    <>
      <JsonLd path="/view-plots" />
      <ViewPlotsPage />
    </>
  )
}
