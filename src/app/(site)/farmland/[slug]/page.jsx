import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { PseoPage } from '@/views/Pseo.jsx'
import { getPseoPage, pseoSlugs } from '@/data/pseo/build.js'

/** /farmland/<keyword> - one prerendered page per search intent in the pSEO data (+ the site-visit page). */
export const dynamicParams = false
export function generateStaticParams() {
  return pseoSlugs('/farmland').map((slug) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  return routeMetadata(`/farmland/${slug}`)
}

export default async function Page({ params }) {
  const { slug } = await params
  const path = `/farmland/${slug}`
  return (
    <>
      <JsonLd path={path} />
      <PseoPage page={getPseoPage(path)} />
    </>
  )
}
