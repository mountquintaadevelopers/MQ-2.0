import { Suspense } from 'react'
import { DashboardLeads } from '@/views/DashboardLeads.jsx'

/** /dashboard/leads - the layout has already checked the role; the page reads its filters from the URL. */
export default function Page() {
  return (
    <Suspense>
      <DashboardLeads />
    </Suspense>
  )
}
