'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { Car, IndianRupee, KeyRound, Mic, Ruler, SendHorizontal, SquarePen, X } from 'lucide-react'
import { BotFace } from '../components/ui/BotFace.jsx'
import { useLeadModal } from './LeadModalContext.jsx'
import { hasSubmittedLead, submitLead } from '../lib/submitLead.js'
import { getVisitRequest } from '../lib/visitRequest.js'
import { normalisePhone } from '../lib/validation.js'
import {
  answer,
  ASK_NAME,
  ASK_PHONE,
  askNumber,
  declines,
  FREE_ANSWERS,
  looksLikePhone,
  PHONE_DECLINED,
  PHONE_FAILED,
  phoneFirst,
  PHONE_INVALID,
  phoneThanks,
  readContact,
} from '../lib/chatBrain.js'
import { consentText } from '../data/config.js'

/**
 * The chat assistant - answers questions about Mount Quintaa from the site's own facts (lib/chatBrain.js,
 * no AI service). The first two questions are answered straight away; then it asks for the visitor's
 * name AND phone number (in one message or one at a time - only both together make a "chatbot" lead,
 * sent with the questions asked) before it carries on. A question asked while it waits is answered as
 * soon as both are in. Once a lead is sent (or the site-visit form was filled in this browser) it never
 * asks again.
 *
 *   const { openChat } = useChat()   - the phone dock's "Chat" tile; laptops get a round launcher
 *
 * Its face is the robot (components/ui/BotFace.jsx), standing: on the launcher and the dock tile it watches
 * the pointer and jumps when the visitor goes quiet; it hops and waves on the welcome. Its head sits by
 * each answer.
 *
 * Phones: a full-screen sheet (it follows the visible area when the keyboard opens). Laptops: a card
 * over the bottom-right corner, the page still scrollable behind it. Styles: styles/chat.css (ch-*).
 */
const ChatContext = createContext({ openChat: () => {}, chatOpen: false })

const SUGGESTIONS = [
  { icon: IndianRupee, label: 'Price per sq ft', q: 'What is the price per sq ft?' },
  { icon: Ruler, label: 'Plot sizes', q: 'What is the plot size?' },
  { icon: Car, label: 'Drive from Bengaluru', q: 'How far is it from Bengaluru?' },
  { icon: KeyRound, label: 'How to book a plot', q: 'How do I book a plot?' },
]

/* how far the visitor got: { asked: answers given, lead: number taken } - kept in this browser */
const STORE = 'mq_chat'
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '{}') || {}
  } catch {
    return {}
  }
}
const save = (v) => {
  try {
    localStorage.setItem(STORE, JSON.stringify(v))
  } catch {
    /* storage unavailable - the step just resets next time */
  }
}

/** The conversation - kept by the provider, so closing the panel (or changing page) doesn't lose it. */
function useConversation() {
  const [msgs, setMsgs] = useState([])
  const [typing, setTyping] = useState(false)
  const [askPhone, setAskPhoneState] = useState(false)
  const [need, setNeed] = useState('both') // what the contact step still needs: 'both' | 'name' | 'phone'
  const askRef = useRef(false)
  const gate = useRef(null) // { asked, lead, pending, questions, contact: { name, phone } }
  const timers = useRef([])
  const nextId = useRef(0)
  const busy = useRef(false)
  const memory = useRef({}) // the last topic / plot, for follow-ups ("is it available?") - see lib/chatBrain.js
  const blog = useRef(null) // published blog FAQs/summaries from /api/chat-blog (a promise while loading)

  const setAskPhone = (v) => {
    askRef.current = v
    setAskPhoneState(v)
  }
  const state = () => {
    if (!gate.current) {
      const s = load()
      gate.current = {
        asked: s.asked || 0,
        lead: !!s.lead || !!getVisitRequest() || hasSubmittedLead(),
        pending: null,
        questions: [],
        contact: { name: null, phone: null }, // a lead needs both - kept until it's sent
      }
    }
    return gate.current
  }
  const stillNeeds = (c) => (!c.name && !c.phone ? 'both' : !c.name ? 'name' : 'phone')
  const persist = () => save({ asked: gate.current.asked, lead: gate.current.lead })

  // on opening: someone who used up the free answers last time starts at the number step
  const prepare = useCallback(() => {
    const s = state()
    setAskPhone(!s.lead && s.asked >= FREE_ANSWERS)
    setNeed(stillNeeds(s.contact))
    // the blog's published FAQs and summaries, once per page visit (answers fall back to them - lib/chatBlog.js)
    if (!blog.current)
      blog.current = fetch('/api/chat-blog')
        .then((r) => (r.ok ? r.json() : { posts: [] }))
        .then((d) => (blog.current = Array.isArray(d.posts) ? d.posts : []))
        .catch(() => (blog.current = []))
  }, [])
  // the posts once loaded ([] while loading or if the blog can't be read)
  const blogPosts = () => (Array.isArray(blog.current) ? blog.current : [])

  const push = (m) => setMsgs((list) => [...list, { id: ++nextId.current, ...m }])
  // the bot "types" for a moment (longer answers a little longer), then the message appears
  const say = (m, delay) =>
    new Promise((resolve) => {
      setTyping(true)
      const ms = delay ?? 380 + Math.min((m.text?.length || 0) * 5, 620)
      timers.current.push(
        setTimeout(() => {
          setTyping(false)
          push({ from: 'bot', ...m })
          resolve()
        }, ms)
      )
    })

  // both the name and the number are in - save the "Chatbot" lead
  const takeDetails = async () => {
    const s = state()
    const { name, phone } = s.contact
    setTyping(true)
    try {
      await submitLead('chatbot', {
        name,
        phone: normalisePhone(phone),
        interest: s.questions.join(' | ').slice(0, 900), // what they asked, for the call
      })
    } catch (err) {
      setTyping(false)
      // "We already have your details" (3 in an hour from this number) - the team has it, so carry on
      if (!err?.userMessage) return say(PHONE_FAILED, 200)
      await say({ text: err.userMessage }, 200)
      s.lead = true
      persist()
      setAskPhone(false)
      return
    }
    setTyping(false)
    s.lead = true
    persist()
    setAskPhone(false)
    const pending = s.pending
    s.pending = null
    await say(phoneThanks(phone.trim(), !!pending, name), 250)
    if (pending) for (const m of answer(pending, { lead: true, memory: memory.current, blog: blogPosts() }).msgs) await say(m)
  }

  const send = async (raw) => {
    const text = raw.trim()
    if (!text || busy.current) return
    busy.current = true
    try {
      const s = state()
      push({ from: 'user', text })

      // the name + number step - asked for, or a number offered unprompted. A lead needs BOTH: they can
      // come in one message ("Hari 98765 43210") or one at a time; we ask for whatever is still missing.
      if (!s.lead && (askRef.current || looksLikePhone(text))) {
        const got = readContact(text)
        if (got.phone) s.contact.phone = got.phone
        if (got.name) s.contact.name = got.name
        if (got.phone || got.name) {
          setNeed(stillNeeds(s.contact))
          if (s.contact.name && s.contact.phone) return await takeDetails()
          setAskPhone(true)
          return await say(s.contact.phone ? ASK_NAME : askNumber(s.contact.name))
        }
        if (askRef.current) {
          if (got.badPhone || looksLikePhone(text, 3)) return await say(PHONE_INVALID)
          if (declines(text)) return await say(PHONE_DECLINED)
          s.pending = text // a question while we wait - answered once the name and number are in
          s.questions.push(text)
          return await say(phoneFirst(stillNeeds(s.contact)))
        }
      }

      const r = answer(text, { lead: s.lead, memory: memory.current, blog: blogPosts() })
      if (r.counts) {
        s.questions.push(text)
        if (!s.lead) s.asked += 1
        persist()
      }
      for (const m of r.msgs) await say(m)
      if (!s.lead && s.asked >= FREE_ANSWERS) {
        setAskPhone(true)
        await say(ASK_PHONE, 650)
      }
    } finally {
      busy.current = false
    }
  }

  // a fresh conversation (the step reached is kept)
  const reset = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    busy.current = false
    setTyping(false)
    setMsgs([])
    memory.current = {}
    if (gate.current) gate.current.pending = null
  }

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  return { msgs, typing, askPhone, need, send, reset, prepare }
}

export function ChatProvider({ children }) {
  const [open, setOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const opener = useRef(null)
  const convo = useConversation()
  const { prepare } = convo

  const openChat = useCallback(() => {
    opener.current = document.activeElement
    prepare()
    setClosing(false)
    setOpen(true)
  }, [prepare])
  const closeChat = useCallback(() => setClosing(true), [])
  const closed = useCallback(() => {
    setOpen(false)
    setClosing(false)
    opener.current?.focus?.({ preventScroll: true })
  }, [])

  const value = useMemo(() => ({ openChat, chatOpen: open }), [openChat, open])

  return (
    <ChatContext.Provider value={value}>
      {children}
      {/* laptops and tablets: the robot launcher (phones open the chat from the dock) */}
      <button type="button" className="ch-launch" onClick={openChat} hidden={open} aria-label="Chat with Mount Quintaa" aria-haspopup="dialog">
        <BotFace full live={!open} jumpy entrance="arrive" />
      </button>
      {open && <ChatPanel convo={convo} closing={closing} onClose={closeChat} onClosed={closed} />}
    </ChatContext.Provider>
  )
}

function ChatPanel({ convo, closing, onClose, onClosed }) {
  const { msgs, typing, askPhone, need, send, reset } = convo
  // the input while the contact step waits: name, number, or both in one line
  const askLabel = need === 'name' ? 'Your name' : need === 'phone' ? 'Your phone number' : 'Your name and phone number'
  const askingPhoneOnly = askPhone && need === 'phone'
  const { openLead, isOpen: leadOpen } = useLeadModal()
  const [text, setText] = useState('')
  const [phone, setPhone] = useState(false) // the full-screen phone layout
  const [micOk, setMicOk] = useState(false)
  const [listening, setListening] = useState(false)
  const panelRef = useRef(null)
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const recRef = useRef(null)
  const leadOpenRef = useRef(leadOpen)
  leadOpenRef.current = leadOpen

  // phone or laptop layout; voice input where the browser has it
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 47.99rem)')
    const sync = () => setPhone(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    setMicOk(!!(window.SpeechRecognition || window.webkitSpeechRecognition))
    return () => mq.removeEventListener('change', sync)
  }, [])

  // phones: the sheet covers the page, so the page stops scrolling; it fits the area the keyboard leaves
  useEffect(() => {
    if (!phone) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const vv = window.visualViewport
    const el = panelRef.current
    const fit = () => {
      if (!vv || !el) return
      el.style.setProperty('--ch-h', `${vv.height}px`)
      el.style.setProperty('--ch-top', `${vv.offsetTop}px`)
    }
    fit()
    vv?.addEventListener('resize', fit)
    vv?.addEventListener('scroll', fit)
    return () => {
      document.body.style.overflow = prev
      vv?.removeEventListener('resize', fit)
      vv?.removeEventListener('scroll', fit)
    }
  }, [phone])

  // laptops: straight into the field (phones wait for a tap, so the keyboard doesn't cover the suggestions)
  useEffect(() => {
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }, [])

  // Esc closes (unless a form opened from the chat is on top)
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !leadOpenRef.current && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // the closing animation, then gone
  useEffect(() => {
    if (!closing) return
    const t = setTimeout(onClosed, 190)
    return () => clearTimeout(t)
  }, [closing, onClosed])

  // keep the newest message in view
  useEffect(() => {
    const el = bodyRef.current
    if (el && msgs.length) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [msgs, typing])

  useEffect(() => () => recRef.current?.abort?.(), [])

  const submit = (e) => {
    e.preventDefault()
    if (!text.trim() || typing) return
    recRef.current?.stop?.()
    send(text)
    setText('')
  }

  const toggleMic = () => {
    if (listening) return recRef.current?.stop()
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const rec = new SR()
    rec.lang = 'en-IN'
    rec.interimResults = true
    rec.onresult = (e) => setText(Array.from(e.results, (r) => r[0].transcript).join(''))
    rec.onend = () => setListening(false)
    rec.onerror = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  // a link to a page closes the phone sheet (it covers the page it opens)
  const onNavigate = () => phone && onClose()
  const showMic = micOk && !askPhone && !text.trim()

  return (
    <div
      ref={panelRef}
      className="ch-panel"
      data-closing={closing || undefined}
      role="dialog"
      aria-modal={phone || undefined}
      aria-labelledby="ch-title"
    >
      <header className="ch-head">
        <button type="button" className="ch-hbtn" onClick={onClose} aria-label="Close chat">
          <X className="size-5" strokeWidth={1.9} aria-hidden="true" />
        </button>
        <p id="ch-title" className="ch-title">
          Ask Mount Quintaa
        </p>
        <button type="button" className="ch-hbtn" onClick={reset} disabled={!msgs.length} aria-label="Start a new chat">
          <SquarePen className="size-[1.15rem]" strokeWidth={1.9} aria-hidden="true" />
        </button>
      </header>

      <div ref={bodyRef} className="ch-body" data-lenis-prevent>
        {msgs.length === 0 ? (
          <div className="ch-hello">
            <div className="ch-hello-main">
              <div className="ch-orb" aria-hidden="true">
                <BotFace full live entrance="hop" />
              </div>
              <h2 className="ch-hello-title">What can I help you with?</h2>
              <p className="ch-hello-sub">{askPhone ? 'Share your name and phone number below to carry on.' : 'Ask about the plots, prices or visits.'}</p>
            </div>
            <ul className="ch-chips">
              {SUGGESTIONS.map(({ icon: Icon, label, q }) => (
                <li key={label}>
                  <button type="button" className="ch-chip" onClick={() => send(q)} disabled={typing}>
                    <Icon aria-hidden="true" strokeWidth={1.9} />
                    <span>{label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="ch-log" role="log" aria-live="polite">
            {msgs.map((m, i) =>
              m.from === 'user' ? (
                <li key={m.id} className="ch-msg ch-user">
                  <p className="ch-bubble">
                    <span className="sr-only">You: </span>
                    {m.text}
                  </p>
                </li>
              ) : (
                <li key={m.id} className="ch-msg ch-bot">
                  {/* the avatar starts each run of replies */}
                  <Avatar gap={i > 0 && msgs[i - 1].from === 'bot'} />
                  <div className="ch-bubble">
                    <p>
                      <span className="sr-only">Mount Quintaa: </span>
                      {m.text}
                    </p>
                    {m.rows && (
                      <dl className="ch-rows">
                        {m.rows.map((r) => (
                          <div key={r.label}>
                            <dt>{r.label}</dt>
                            {r.value && <dd>{r.value}</dd>}
                          </div>
                        ))}
                      </dl>
                    )}
                    {m.actions && (
                      <div className="ch-acts">
                        {m.actions.map((a, k) => (
                          <ChatAction key={a.label} a={a} main={k === 0} openLead={openLead} onNavigate={onNavigate} />
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              )
            )}
            {typing && (
              <li className="ch-msg ch-bot ch-typing" aria-hidden="true">
                <Avatar gap={msgs[msgs.length - 1]?.from === 'bot'} busy />
                <p className="ch-think">Typing…</p>
              </li>
            )}
          </ol>
        )}
      </div>

      <form className="ch-bar" onSubmit={submit}>
        <div className="ch-field">
          <label htmlFor="ch-input" className="sr-only">
            {askPhone ? askLabel : 'Your question'}
          </label>
          <input
            ref={inputRef}
            id="ch-input"
            className="ch-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={askPhone ? askLabel : listening ? 'Listening…' : 'Ask anything about the plots'}
            autoComplete={askingPhoneOnly ? 'tel' : askPhone && need === 'name' ? 'name' : 'off'}
            type={askingPhoneOnly ? 'tel' : 'text'}
            inputMode={askingPhoneOnly ? 'tel' : 'text'}
            enterKeyHint="send"
            maxLength={300}
          />
          {showMic || listening ? (
            <button
              type="button"
              className="ch-mic"
              onClick={toggleMic}
              aria-pressed={listening}
              aria-label={listening ? 'Stop listening' : 'Ask by voice'}
            >
              <Mic className="size-5" strokeWidth={1.9} aria-hidden="true" />
            </button>
          ) : (
            <button type="submit" className="ch-send" disabled={!text.trim() || typing} aria-label="Send">
              <SendHorizontal className="size-[1.15rem]" strokeWidth={2} aria-hidden="true" />
            </button>
          )}
        </div>
        {askPhone && <p className="ch-note">{consentText}</p>}
      </form>
    </div>
  )
}

/** The robot beside a run of answers (an empty space under the first; looking up, thinking, while it types). */
function Avatar({ gap, busy }) {
  if (gap) return <span className="ch-av is-gap" aria-hidden="true" />
  return (
    <span className={busy ? 'ch-av is-busy' : 'ch-av'} aria-hidden="true">
      <BotFace look={busy ? [-4, -4] : undefined} />
    </span>
  )
}

/** A button under an answer: a page, a form, or a call / WhatsApp / map link. */
function ChatAction({ a, main, openLead, onNavigate }) {
  const cls = `ch-act${main ? ' is-main' : ''}`
  if (a.to)
    return (
      <Link href={a.to} className={cls} onClick={onNavigate}>
        {a.label}
      </Link>
    )
  if (a.lead)
    return (
      <button type="button" className={cls} onClick={() => openLead(a.lead)}>
        {a.label}
      </button>
    )
  return (
    <a href={a.href} className={cls} {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {a.label}
    </a>
  )
}

export const useChat = () => useContext(ChatContext)
