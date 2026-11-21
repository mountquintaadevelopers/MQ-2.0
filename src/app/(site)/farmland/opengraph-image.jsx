import { OG_SIZE, ogImage } from '@/lib/ogImage.jsx'
import { pseoHub } from '@/data/pseo/build.js'

/** The share image for /farmland (built once, at build time). */
export const size = OG_SIZE
export const contentType = 'image/jpeg'
export const alt = 'Aerial view of the Mount Quintaa farm plots - farmland near Bangalore'

export default function Image() {
  return ogImage({ title: pseoHub.heroTitle || pseoHub.h1 })
}
