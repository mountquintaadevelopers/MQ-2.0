import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { PrivacyPolicy } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/privacy-policy')

export default function Page() {
  return (
    <>
      <JsonLd path="/privacy-policy" />
      <PrivacyPolicy />
    </>
  )
}
