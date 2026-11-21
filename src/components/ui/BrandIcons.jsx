/**
 * Brand marks as inline SVG (lucide no longer ships brand logos).
 * All are decorative: the parent link/button carries the accessible label.
 */
const base = { viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true, focusable: false }

export const WHATSAPP_PATH =
  'M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.48-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.48.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.79-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.37 9.37 0 0 1-1.44-5c0-5.18 4.22-9.4 9.41-9.4a9.34 9.34 0 0 1 6.65 2.76 9.34 9.34 0 0 1 2.75 6.65c0 5.19-4.22 9.4-9.4 9.4m8-17.41A11.25 11.25 0 0 0 12.05.77C5.82.77.75 5.84.75 12.07c0 1.99.52 3.93 1.51 5.65L.66 23.5l5.92-1.55a11.3 11.3 0 0 0 5.47 1.39h.01c6.23 0 11.3-5.07 11.3-11.3 0-3.02-1.18-5.86-3.31-7.99'

export const WhatsAppIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d={WHATSAPP_PATH} />
  </svg>
)

export const InstagramIcon = ({ className = 'size-5' }) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
  </svg>
)

export const FacebookIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.7c0-.85.24-1.43 1.46-1.43h1.55V4.64a20.6 20.6 0 0 0-2.27-.12c-2.24 0-3.78 1.37-3.78 3.89v2.17H7.93v2.94h2.53V21z" />
  </svg>
)

export const YouTubeIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.76 2 12 2 12s0 3.24.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.24 22 12 22 12s0-3.24-.42-4.81M10 15V9l5.2 3z" />
  </svg>
)

export const LinkedInIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M6.94 8.98H3.56V20h3.38zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92M20.44 13.68c0-3.2-.69-5.66-4.43-5.66-1.8 0-3 .99-3.5 1.92h-.05V8.98H9.22V20h3.37v-5.45c0-1.44.27-2.83 2.06-2.83 1.76 0 1.78 1.65 1.78 2.92V20h3.38z" />
  </svg>
)

/** X (formerly Twitter) - the blog's share buttons. */
export const XIcon = ({ className = 'size-5' }) => (
  <svg {...base} className={className}>
    <path d="M17.75 3h3.07l-6.71 7.67L22 21h-6.18l-4.84-6.33L5.44 21H2.37l7.18-8.2L2 3h6.34l4.37 5.78zm-1.08 16.18h1.7L7.4 4.73H5.58z" />
  </svg>
)

export const socialIcons = {
  instagram: { Icon: InstagramIcon, label: 'Instagram' },
  facebook: { Icon: FacebookIcon, label: 'Facebook' },
  youtube: { Icon: YouTubeIcon, label: 'YouTube' },
  linkedin: { Icon: LinkedInIcon, label: 'LinkedIn' },
}
