import { site } from '@/data/config.js'
import { supabaseConfigured } from '@/lib/supabaseServer.js'
import { Signup } from '@/views/Signup.jsx'

export const metadata = { title: `Create an account | ${site.name}`, robots: { index: false, follow: false } }

export default function Page() {
  return <Signup connected={supabaseConfigured} />
}
