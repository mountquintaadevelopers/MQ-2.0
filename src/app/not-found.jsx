import { routeMetadata } from '@/components/seo/head.js'
import { NotFound } from '@/views/Pages.jsx'

/** Every unknown URL (served with a real 404 status; Next.js adds robots "noindex" itself). */
export const metadata = { ...routeMetadata('/404'), robots: undefined }

export default function NotFoundPage() {
  return <NotFound />
}
