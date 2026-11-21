import { routeMetadata } from '@/components/seo/head.js'
import { NotFound } from '@/views/Pages.jsx'
import SiteLayout from './(site)/layout.jsx'

/** Every unknown URL (served with a real 404 status; Next.js adds robots "noindex" itself). */
export const metadata = { ...routeMetadata('/404'), robots: undefined }

// The 404 page lives at the app root (outside the "(site)" group), so it adds the website frame itself.
export default function NotFoundPage() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  )
}
