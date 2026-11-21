import { redirect } from 'next/navigation'

/** /dashboard opens the Leads page (the only dashboard page for now). */
export default function Page() {
  redirect('/dashboard/leads')
}
