import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { PseoPage } from '@/views/Pseo.jsx'
import { getPseoPage, pseoSlugs } from '@/data/pseo/build.js'

/** /farmland-near/<place> - one prerendered page per area, locality, tech park and route in the pSEO data. */
export const dynamicParams = false
export function generateStaticParams() {
  return pseoSlugs('/farmland-near').map((slug) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  return routeMetadata(`/farmland-near/${slug}`)
}

export default async function Page({ params }) {
  const { slug } = await params
  const path = `/farmland-near/${slug}`
  return (
    <>
      <JsonLd path={path} />
      <PseoPage page={getPseoPage(path)} />
    </>
  )
}
