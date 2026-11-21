import { site } from '@/data/config.js'
import { safeNext, supabaseConfigured } from '@/lib/supabaseServer.js'
import { Login } from '@/views/Login.jsx'

// Staff page: kept out of search results (and out of sitemap.xml - it isn't in `pages` in config.js)
export const metadata = { title: `Log in | ${site.name}`, robots: { index: false, follow: false } }

export default async function Page({ searchParams }) {
  const { next, error } = await searchParams
  return <Login next={safeNext(next) || ''} linkError={error === 'link'} connected={supabaseConfigured} />
}
