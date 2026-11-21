import { site } from '@/data/config.js'
import { getSessionProfile } from '@/lib/supabaseServer.js'
import { applyLeadFilters, businessDate, formatDateTime, readLeadFilters, sourceLabel, statusLabel } from '@/lib/leadQueries.js'

/**
 * GET /dashboard/leads/export?<the page's filters> - admins only (403 for anyone else, checked here on
 * the server; the database would refuse archived leads to a manager anyway). Every lead in the current
 * filters with every field, UTMs included, as "mount-quintaa-leads-YYYY-MM-DD.csv": UTF-8 with a BOM so
 * Excel shows ₹ and names correctly.
 */
const COLUMNS = [
  ['Received', (l) => formatDateTime(l.created_at)],
  ['Name', (l) => l.name],
  ['Phone', (l) => l.phone],
  ['Email', (l) => l.email],
  ['City', (l) => l.city],
  ['Budget', (l) => l.budget],
  ['Plot', (l) => l.plot],
  ['Visit date', (l) => l.visit_date],
  ['People', (l) => l.visitors],
  ['Interested in', (l) => l.interest],
  ['Callback', (l) => (l.callback == null ? '' : l.callback ? 'Yes' : 'No')],
  ['Source', (l) => sourceLabel(l.source)],
  ['Status', (l) => statusLabel(l.status)],
  ['Follow up on', (l) => l.follow_up_on],
  ['Sent from', (l) => l.page_path],
  ['First page', (l) => l.landing_page],
  ['Came from', (l) => l.referrer || 'Direct visit'],
  ['utm_source', (l) => l.utm_source],
  ['utm_medium', (l) => l.utm_medium],
  ['utm_campaign', (l) => l.utm_campaign],
  ['utm_term', (l) => l.utm_term],
  ['utm_content', (l) => l.utm_content],
  ['Archived', (l) => (l.archived_at ? formatDateTime(l.archived_at) : '')],
  ['Lead ID', (l) => l.id],
]

/** One CSV cell. Text starting with = + - @ would run as a formula in Excel: a leading tab keeps it text
    (the phone "+91 …" included) without showing anything extra. */
function cell(value) {
  let text = value == null ? '' : String(value)
  if (/^[=+\-@]/.test(text)) text = `\t${text}`
  return /[",\r\n\t]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export async function GET(request) {
  const { supabase, profile } = await getSessionProfile()
  if (profile?.role !== 'admin') return new Response('Only admins can export leads.', { status: 403 })

  const filters = readLeadFilters(request.nextUrl.searchParams)
  // read in batches of 1000 (Supabase's page limit) until every lead is in
  const leads = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await applyLeadFilters(
      supabase.from('leads').select('*').order('created_at', { ascending: false }).range(from, from + 999),
      filters
    )
    if (error) return new Response(`Export failed: ${error.message}`, { status: 500 })
    leads.push(...data)
    if (data.length < 1000) break
  }

  const lines = [COLUMNS.map(([title]) => cell(title)).join(','), ...leads.map((lead) => COLUMNS.map(([, get]) => cell(get(lead))).join(','))]
  const filename = `${site.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-leads-${businessDate()}.csv`
  return new Response(`﻿${lines.join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  })
}
