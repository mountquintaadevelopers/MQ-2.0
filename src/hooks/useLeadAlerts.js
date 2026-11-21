import { useCallback, useEffect, useRef, useState } from 'react'
import { createSupabaseBrowser } from '../lib/supabaseBrowser.js'
import { sourceLabel } from '../lib/leadQueries.js'

/**
 * Live leads for the dashboard (components/dashboard/DashboardShell.jsx):
 *   • listens to Supabase Realtime on the `leads` table - the database only sends each person the leads
 *     they may read (managers never get archived ones);
 *   • on every change calls onChange() (the list, stats and bell refresh);
 *   • on a NEW lead, when "Sound & desktop alerts" is on: a short chime and a desktop notification
 *     "New lead – {name} · {source}" (clicking it opens the lead), and onNewLead(lead) for the in-page card.
 * The On/Off choice is remembered per browser (localStorage).
 *
 * Desktop notifications need the browser's "Allow": it is asked when alerts are switched on, or - since they
 * are on by default - on the first click in the dashboard. `permission` tells the user menu if it's blocked.
 *
 *   const { alertsOn, setAlertsOn, permission } = useLeadAlerts({ enabled, onChange, onNewLead, onView })
 * enabled: false → nothing is listened to (the SEO writer has no leads).
 */
const STORAGE_KEY = 'mq_lead_alerts'

const readAlertsOn = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off' // on unless switched off
  } catch {
    return true
  }
}

/** Two soft rising notes, made in the browser (no sound file to download). */
function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioCtx()
    const start = ctx.currentTime
    ;[880, 1320].forEach((frequency, i) => {
      const t = start + i * 0.16
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
      oscillator.connect(gain).connect(ctx.destination)
      oscillator.start(t)
      oscillator.stop(t + 0.45)
    })
    setTimeout(() => ctx.close(), 1200)
  } catch {
    /* no audio (blocked until the page is clicked once, or not supported) - the card still shows */
  }
}

/** The browser's answer for desktop notifications: 'granted' | 'denied' | 'default' (not asked yet) | 'unsupported'. */
const readPermission = () => (typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported')

export function useLeadAlerts({ enabled = true, onChange, onNewLead, onView }) {
  const [alertsOn, setAlertsOnState] = useState(true)
  const [permission, setPermission] = useState('default')
  const asking = useRef(false)
  // the latest callbacks and setting, without re-subscribing to Realtime every render
  const latest = useRef({ onChange, onNewLead, onView, alertsOn })
  latest.current = { onChange, onNewLead, onView, alertsOn }

  useEffect(() => {
    setAlertsOnState(readAlertsOn())
    setPermission(readPermission())
  }, [])

  /** Ask "Allow notifications?" - browsers only allow this right after a click. */
  const askPermission = useCallback(() => {
    if (readPermission() !== 'default' || asking.current) return
    asking.current = true
    Notification.requestPermission()
      .then((answer) => setPermission(answer))
      .catch(() => setPermission(readPermission()))
      .finally(() => {
        asking.current = false
      })
  }, [])

  const setAlertsOn = useCallback(
    (on) => {
      setAlertsOnState(on)
      try {
        localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
      } catch {
        /* storage blocked - the choice lasts until the page is closed */
      }
      if (on) askPermission()
    },
    [askPermission]
  )

  // Alerts are on (the default) but the browser was never asked: ask on the first click anywhere in the dashboard
  useEffect(() => {
    if (!enabled || !alertsOn || permission !== 'default') return
    const onFirstClick = () => askPermission()
    document.addEventListener('pointerdown', onFirstClick, { once: true, capture: true })
    return () => document.removeEventListener('pointerdown', onFirstClick, { capture: true })
  }, [enabled, alertsOn, permission, askPermission])

  // Allowed or blocked in the browser's settings meanwhile? Re-read it whenever the tab is back in front.
  useEffect(() => {
    if (!enabled) return
    const refresh = () => setPermission(readPermission())
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [enabled])

  useEffect(() => {
    if (!enabled) return // the SEO writer: no leads, so no live channel
    const supabase = createSupabaseBrowser()
    const channel = supabase
      .channel('dashboard-leads')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, (payload) => {
        const { onChange, onNewLead, onView, alertsOn } = latest.current
        onChange?.(payload)
        if (payload.eventType !== 'INSERT' || !alertsOn) return
        const lead = payload.new
        playChime()
        onNewLead?.(lead)
        if ('Notification' in window && Notification.permission === 'granted') {
          const note = new Notification(`New lead – ${lead.name} · ${sourceLabel(lead.source)}`, {
            body: 'Click to view the lead.',
            tag: `lead-${lead.id}`,
            icon: '/icons/icon-192.png',
          })
          note.onclick = () => {
            window.focus()
            onView?.(lead.id)
            note.close()
          }
        }
      })
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [enabled])

  return { alertsOn, setAlertsOn, permission }
}
