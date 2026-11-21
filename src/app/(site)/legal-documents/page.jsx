import { routeMetadata } from '@/components/seo/head.js'
import { JsonLd } from '@/components/seo/JsonLd.jsx'
import { LegalDocuments } from '@/views/Pages.jsx'

export const metadata = routeMetadata('/legal-documents')

export default function Page() {
  return (
    <>
      <JsonLd path="/legal-documents" />
      <LegalDocuments />
    </>
  )
}
