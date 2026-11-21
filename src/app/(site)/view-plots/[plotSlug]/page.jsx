import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { PlotPage } from '@/views/Pages.jsx'
import { plotPath, plots } from '@/data/config.js'

/** One prerendered page per plot (/view-plots/plot-N); any other slug is a 404. */
export const dynamicParams = false
export function generateStaticParams() {
  return plots.map((p) => ({ plotSlug: plotPath(p).split('/').pop() }))
}

export async function generateMetadata({ params }) {
  const { plotSlug } = await params
  return routeMetadata(`/view-plots/${plotSlug}`)
}

export default async function Page({ params }) {
  const { plotSlug } = await params
  return (
    <>
      <JsonLd path={`/view-plots/${plotSlug}`} />
      <PlotPage plotSlug={plotSlug} />
    </>
  )
}
