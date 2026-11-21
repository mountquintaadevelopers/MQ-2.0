import { WHATSAPP_PATH } from './BrandIcons.jsx'

/**
 * Small animated icons for the contact cards - drawn on lucide's 24px grid with a 1.8 stroke so they
 * sit with the rest of the site's icons. Every few seconds each one acts out what it means: the phone
 * rings, the WhatsApp bubble pops, the envelope opens, the pin drops, the clock hand sweeps, the car
 * drives, the hourglass turns, the backpack hops. Cards take turns (landing.css, ai-*), the motion
 * pauses off screen and is still for reduced motion. Decorative: the card's title carries the meaning.
 */
function Svg({ name, className = '', children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`ai ai-${name} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

export const CallIcon = ({ className }) => (
  <Svg name="call" className={className}>
    <path
      className="ai-handset"
      d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"
    />
    <path className="ai-wave ai-wave-1" d="M13 6a5 5 0 0 1 5 5" />
    <path className="ai-wave ai-wave-2" d="M13 2a9 9 0 0 1 9 9" />
  </Svg>
)

export const ChatIcon = ({ className }) => (
  <Svg name="chat" className={className}>
    <path className="ai-bubble" d={WHATSAPP_PATH} fill="currentColor" stroke="none" />
  </Svg>
)

export const MailIcon = ({ className }) => (
  <Svg name="mail" className={className}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path className="ai-flap" d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
  </Svg>
)

export const PinIcon = ({ className }) => (
  <Svg name="pin" className={className}>
    <g className="ai-drop">
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </g>
  </Svg>
)

export const ClockIcon = ({ className }) => (
  <Svg name="clock" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 12l3.5 2" />
    <path className="ai-hand" d="M12 12V6" />
  </Svg>
)

export const CarIcon = ({ className }) => (
  <Svg name="car" className={className}>
    <g transform="translate(0 -1.5)">
      <g className="ai-body">
        <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
        <circle cx="7" cy="17" r="2" />
        <path d="M9 17h6" />
        <circle cx="17" cy="17" r="2" />
      </g>
    </g>
    <path className="ai-road" d="M1 21.5h22" strokeDasharray="3 3" />
  </Svg>
)

export const HourglassIcon = ({ className }) => (
  <Svg name="hourglass" className={className}>
    <g className="ai-turn">
      <path d="M5 22h14" />
      <path d="M5 2h14" />
      <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
      <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
      {/* the sand: a heap in the lower bulb; after the turn it drains while the other heap fills */}
      <path className="ai-sand ai-sand-a" d="M8.6 20.6h6.8L12 16.8z" fill="currentColor" stroke="none" />
      <path className="ai-sand ai-sand-b" d="M8.6 3.4h6.8L12 7.2z" fill="currentColor" stroke="none" />
    </g>
  </Svg>
)

export const BackpackIcon = ({ className }) => (
  <Svg name="pack" className={className}>
    <g className="ai-hop">
      <path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
      <path d="M8 10h8" />
      <path d="M8 18h8" />
      <path d="M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6" />
      <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </g>
  </Svg>
)
