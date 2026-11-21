'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BellRing, X } from 'lucide-react'
import { Sidebar } from './Sidebar.jsx'
import { TopBar } from './TopBar.jsx'
import { useLeadAlerts } from '../../hooks/useLeadAlerts.js'
import { createSupabaseBrowser } from '../../lib/supabaseBrowser.js'
import { sourceLabel } from '../../lib/leadQueries.js'
import { site } from '../../data/config.js'

/**
 * The dashboard frame (rendered by app/dashboard/layout.jsx after the role check): sidebar, top bar
 * with the bell and user menu, the page, and the live "new lead" card. It also owns what every
 * dashboard page shares, through useDashboard():
 *   profile      { id, full_name, email, role }
 *   liveVersion  goes up on every Realtime change → pages re-fetch their data
 *   refreshBell  re-counts the unseen leads (after a lead is opened)
 *   openLead(id) opens a lead's panel on the Leads page (keeping the current filters)
 */
const DashboardContext = createContext(null)
export const useDashboard = () => useContext(DashboardContext)

export function DashboardShell({ profile, children }) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [liveVersion, setLiveVersion] = useState(0)
  const [unseen, setUnseen] = useState({ count: 0, leads: [] })
  const [newLead, setNewLead] = useState(null) // the in-page "New lead" card
  // Leads, the bell and new-lead alerts are for admins and managers only (not the SEO writer)
  const leadsAccess = profile.role === 'admin' || profile.role === 'manager'

  const refreshBell = useCallback(async () => {
    if (!leadsAccess) return
    const supabase = createSupabaseBrowser()
    const [count, list] = await Promise.all([supabase.rpc('my_unseen_lead_count'), supabase.rpc('my_unseen_leads', { max_rows: 8 })])
    setUnseen({ count: count.data ?? 0, leads: list.data ?? [] })
  }, [leadsAccess])

  useEffect(() => {
    refreshBell()
  }, [refreshBell])

  const openLead = useCallback(
    (id) => {
      // on the Leads page keep the filters; from anywhere else start fresh
      const params = new URLSearchParams(window.location.pathname === '/dashboard/leads' ? window.location.search : '')
      params.set('lead', id)
      router.push(`/dashboard/leads?${params}`, { scroll: false })
    },
    [router]
  )

  const markAllSeen = useCallback(async () => {
    await createSupabaseBrowser().rpc('mark_all_leads_seen')
    await refreshBell()
    setLiveVersion((v) => v + 1) // the NEW tags in the list go too
  }, [refreshBell])

  const { alertsOn, setAlertsOn, permission } = useLeadAlerts({
    enabled: leadsAccess,
    onChange: () => {
      setLiveVersion((v) => v + 1)
      refreshBell()
    },
    onNewLead: setNewLead,
    onView: openLead,
  })

  // The tab title shows the unseen count: "(3) Leads – Mount Quintaa"
  useEffect(() => {
    if (leadsAccess) document.title = `${unseen.count ? `(${unseen.count}) ` : ''}Leads – ${site.name}`
  }, [unseen.count, leadsAccess])

  // the new-lead card disappears by itself after 8 seconds
  useEffect(() => {
    if (!newLead) return
    const timer = setTimeout(() => setNewLead(null), 8000)
    return () => clearTimeout(timer)
  }, [newLead])

  return (
    <DashboardContext.Provider value={{ profile, liveVersion, refreshBell, openLead }}>
      <div className="dash-app">
        <Sidebar role={profile.role} open={menuOpen} onClose={() => setMenuOpen(false)} />
        <div className="dash-main">
          <TopBar
            profile={profile}
            leadsAccess={leadsAccess}
            onOpenMenu={() => setMenuOpen(true)}
            unseen={unseen}
            onOpenLead={openLead}
            onMarkAllSeen={markAllSeen}
            alertsOn={alertsOn}
            setAlertsOn={setAlertsOn}
            notifyPermission={permission}
          />
          <main id="main" className="dash-content">
            {children}
          </main>
        </div>

        {newLead && (
          <div className="dash-new-lead-alert" role="status">
            <BellRing className="dash-new-lead-alert-icon" aria-hidden="true" />
            <p className="dash-new-lead-alert-text">
              <strong>New lead – {newLead.name}</strong>
              <span>{sourceLabel(newLead.source)}</span>
            </p>
            <button
              type="button"
              className="dash-button dash-button-primary dash-button-small"
              onClick={() => {
                openLead(newLead.id)
                setNewLead(null)
              }}
            >
              View
            </button>
            <button type="button" className="dash-icon-button" onClick={() => setNewLead(null)} aria-label="Dismiss">
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </DashboardContext.Provider>
  )
}
