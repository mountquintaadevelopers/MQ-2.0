import { OG_SIZE, ogImage } from '@/lib/ogImage.jsx'
import { getPseoPage, pseoSlugs } from '@/data/pseo/build.js'

/** The share image for each /farmland-near/<place> page: the land from the air, with the page's heading. */
export const size = OG_SIZE
export const contentType = 'image/jpeg'
export const alt = 'Aerial view of the Mount Quintaa farm plots near Veppanapalli, Krishnagiri'
export const dynamicParams = false
export function generateStaticParams() {
  return pseoSlugs('/farmland-near').map((slug) => ({ slug }))
}

export default async function Image({ params }) {
  const { slug } = await params
  const page = getPseoPage(`/farmland-near/${slug}`)
  return ogImage({ title: page.heroTitle || page.h1 })
}
