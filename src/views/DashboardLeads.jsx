'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useDashboard } from '../components/dashboard/DashboardShell.jsx'
import { DateRangeChips } from '../components/dashboard/DateRangeChips.jsx'
import { LeadStats } from '../components/dashboard/LeadStats.jsx'
import { LeadsChart } from '../components/dashboard/LeadsChart.jsx'
import { LeadFilters } from '../components/dashboard/LeadFilters.jsx'
import { LeadsTable } from '../components/dashboard/LeadsTable.jsx'
import { Pagination } from '../components/dashboard/Pagination.jsx'
import { LeadPanel } from '../components/dashboard/LeadPanel.jsx'
import { FollowUpDialog } from '../components/dashboard/FollowUpDialog.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { createSupabaseBrowser } from '../lib/supabaseBrowser.js'
import {
  PAGE_SIZE,
  addDays,
  applyLeadFilters,
  businessDate,
  dayStart,
  findRepeatIds,
  rangeTimestamps,
  readLeadFilters,
} from '../lib/leadQueries.js'

/**
 * /dashboard/leads - the Leads page (inside components/dashboard/DashboardShell.jsx).
 * Every filter, the page number and the open lead live in the URL (?range=7d&status=new&page=2&lead=…),
 * so a view can be shared or bookmarked and survives a refresh. Data is read in the browser as the
 * signed-in person, so the database's rules decide what they see (managers: never archived leads).
 * Re-reads after every change - this person's, or anyone's through Realtime (liveVersion).
 */
const LIST_COLUMNS = 'id, created_at, name, phone, email, source, status, follow_up_on, archived_at, lead_views(viewed_at)'
const FILTER_KEYS = ['range', 'from', 'to', 'status', 'source', 'q']

export function DashboardLeads() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const toast = useToast()
  const { profile, liveVersion, refreshBell } = useDashboard()
  const isAdmin = profile.role === 'admin'
  const supabase = useMemo(() => createSupabaseBrowser(), [])

  const filters = useMemo(() => {
    const f = readLeadFilters(searchParams)
    if (!isAdmin) f.archived = false // managers only ever see active leads
    return f
  }, [searchParams, isAdmin])
  const filterKey = JSON.stringify(filters)
  const openId = searchParams.get('lead')

  const [list, setList] = useState({ rows: [], total: 0, loading: true, error: null })
  const [repeatIds, setRepeatIds] = useState(new Set())
  const [stats, setStats] = useState(null)
  const [perDay, setPerDay] = useState([])
  const [editVersion, setEditVersion] = useState(0) // goes up after this person's own changes
  const [followUpLead, setFollowUpLead] = useState(null) // waiting for "Follow up on" in the dialog

  /** Change the URL: empty values are removed; any filter change goes back to page 1. */
  const setParams = useCallback(
    (changes, { keepPage = false } = {}) => {
      const next = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(changes)) {
        if (value === '' || value == null) next.delete(key)
        else next.set(key, String(value))
      }
      if (!keepPage && !('page' in changes)) next.delete('page')
      const query = next.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [searchParams, pathname, router]
  )

  // The list (25 a page) + the Repeat tags
  useEffect(() => {
    let cancelled = false
    setList((l) => ({ ...l, loading: true }))
    const start = (filters.page - 1) * PAGE_SIZE
    const query = applyLeadFilters(
      supabase.from('leads').select(LIST_COLUMNS, { count: 'exact' }).order('created_at', { ascending: false }).range(start, start + PAGE_SIZE - 1),
      filters
    )
    query.then(async ({ data, count, error }) => {
      if (cancelled) return
      // a page past the end (e.g. after leads were archived) → back to page 1
      if (error?.code === 'PGRST103') return setParams({ page: '' }, { keepPage: true })
      if (error) return setList({ rows: [], total: 0, loading: false, error: error.message })
      setList({ rows: data, total: count ?? 0, loading: false, error: null })
      const repeats = await findRepeatIds(supabase, data)
      if (!cancelled) setRepeatIds(repeats)
    })
    return () => {
      cancelled = true
    }
  }, [supabase, filterKey, liveVersion, editVersion])

  // The stats (chosen dates, every status) and "Leads per day" (the last 30 days for "All")
  const statsKey = JSON.stringify([filters.range, filters.from, filters.to, filters.archived])
  useEffect(() => {
    let cancelled = false
    const { fromTs, toTs, fromDay, toDay } = rangeTimestamps(filters)
    const today = businessDate()
    const chartFrom = fromDay || addDays(today, -29)
    const chartTo = toDay || today
    Promise.all([
      supabase.rpc('lead_status_counts', { from_ts: fromTs, to_ts: toTs, archived: filters.archived }),
      supabase.rpc('leads_per_day', { from_ts: dayStart(chartFrom), to_ts: dayStart(addDays(chartTo, 1)), archived: filters.archived }),
    ]).then(([counts, days]) => {
      if (cancelled) return
      const byStatus = Object.fromEntries((counts.data || []).map((r) => [r.status, Number(r.total)]))
      setStats({ byStatus, total: Object.values(byStatus).reduce((a, b) => a + b, 0) })
      const totals = new Map((days.data || []).map((r) => [r.day, Number(r.total)]))
      const series = []
      for (let day = chartFrom; day <= chartTo; day = addDays(day, 1)) series.push({ day, total: totals.get(day) || 0 })
      setPerDay(series)
    })
    return () => {
      cancelled = true
    }
  }, [supabase, statsKey, liveVersion, editVersion])

  /** Save a change to a lead (the database only lets staff change status, follow-up and archive). */
  const updateLead = useCallback(
    async (id, changes) => {
      const { error } = await supabase.from('leads').update(changes).eq('id', id)
      if (error) {
        toast({ tone: 'error', title: 'Couldn’t save the change', message: error.message })
        return false
      }
      setEditVersion((v) => v + 1)
      return true
    },
    [supabase, toast]
  )

  // Choosing "Follow-up" asks for a date first; any other status is saved straight away
  const changeStatus = (lead, status) => {
    if (status === 'follow_up') setFollowUpLead(lead)
    else updateLead(lead.id, { status })
  }

  // The lead panel: open / close / previous / next within this page
  const openLead = useCallback((id) => setParams({ lead: id }, { keepPage: true }), [setParams])
  const closeLead = useCallback(() => setParams({ lead: '' }, { keepPage: true }), [setParams])
  const index = list.rows.findIndex((r) => r.id === openId)
  const prevId = index > 0 ? list.rows[index - 1].id : null
  const nextId = index >= 0 && index < list.rows.length - 1 ? list.rows[index + 1].id : null

  // Keyboard, while the panel is open: ↑/← previous, ↓/→ next, Escape closes.
  // Not while typing, and not while a dialog or dropdown is handling the key.
  useEffect(() => {
    if (!openId) return
    const onKey = (e) => {
      if (e.defaultPrevented || e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      if (document.querySelector('[aria-modal="true"]')) return
      if (e.key === 'Escape') closeLead()
      else if ((e.key === 'ArrowUp' || e.key === 'ArrowLeft') && prevId) {
        e.preventDefault()
        openLead(prevId)
      } else if ((e.key === 'ArrowDown' || e.key === 'ArrowRight') && nextId) {
        e.preventDefault()
        openLead(nextId)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openId, prevId, nextId, openLead, closeLead])

  const hasFilters = FILTER_KEYS.some((key) => searchParams.get(key))
  const clearFilters = () => setParams(Object.fromEntries(FILTER_KEYS.map((key) => [key, ''])))
  const exportParams = new URLSearchParams(searchParams.toString())
  exportParams.delete('lead')
  exportParams.delete('page')

  return (
    <div className="dash-leads" data-panel-open={openId ? true : undefined}>
      <div className="dash-page-head">
        <h1 className="dash-page-title">{filters.archived ? 'Archived leads' : 'Leads'}</h1>
        <DateRangeChips filters={filters} onChange={setParams} />
      </div>

      <LeadStats stats={stats} />
      <LeadsChart days={perDay} allTime={filters.range === 'all'} />

      <LeadFilters
        filters={filters}
        isAdmin={isAdmin}
        hasFilters={hasFilters}
        onChange={setParams}
        onClear={clearFilters}
        exportHref={`/dashboard/leads/export${exportParams.size ? `?${exportParams}` : ''}`}
      />

      <LeadsTable
        rows={list.rows}
        repeatIds={repeatIds}
        loading={list.loading}
        error={list.error}
        empty={filters.archived ? 'archived' : hasFilters ? 'filtered' : 'none'}
        activeId={openId}
        onOpen={openLead}
        onStatusChange={changeStatus}
        onClearFilters={clearFilters}
      />
      <Pagination page={filters.page} pageSize={PAGE_SIZE} total={list.total} onPage={(page) => setParams({ page: page > 1 ? page : '' })} />

      {openId && (
        <LeadPanel
          key={openId}
          leadId={openId}
          isAdmin={isAdmin}
          version={liveVersion + editVersion}
          hasPrev={!!prevId}
          hasNext={!!nextId}
          onPrev={() => prevId && openLead(prevId)}
          onNext={() => nextId && openLead(nextId)}
          onClose={closeLead}
          onUpdate={updateLead}
          onStatusChange={changeStatus}
          onSeen={() => {
            refreshBell()
            setEditVersion((v) => v + 1) // the NEW tag goes
          }}
          onArchived={closeLead}
        />
      )}

      <FollowUpDialog
        lead={followUpLead}
        onClose={() => setFollowUpLead(null)}
        onSave={async (date) => {
          const lead = followUpLead
          setFollowUpLead(null)
          await updateLead(lead.id, { status: 'follow_up', follow_up_on: date })
        }}
      />
    </div>
  )
}
