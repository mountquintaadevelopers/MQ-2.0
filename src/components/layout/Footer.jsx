import { Link } from 'react-router'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { MapEmbed } from '../ui/MapEmbed.jsx'
import { socialIcons } from '../ui/BrandIcons.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { footerLinks, fullAddress, known, site } from '../../data/config.js'
import { mailUrl, telUrl, whatsappBotUrl } from '../../lib/links.js'

/**
 * Site footer — shared by every page. Name, address and phone come from one config entry
 * (NAP consistency for local SEO). No "#" links.
 */
export function Footer() {
  const { openLead } = useLeadModal()
  const { contact, legal } = site
  const linkCls = 'text-sm text-sand/75 transition-colors hover:text-gold-light'
  const headCls = 'mb-5 font-sans text-xs font-semibold uppercase tracking-[0.22em] text-gold-light'

  const renderLink = (l) =>
    l.action ? (
      <button type="button" onClick={() => openLead(l.action)} className={linkCls}>
        {l.label}
      </button>
    ) : (
      <Link to={l.to} className={linkCls}>
        {l.label}
      </Link>
    )

  return (
    <footer className="grain relative isolate bg-forest-deep text-sand" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Site footer
      </h2>
      <div className="container-luxe relative z-10 pb-8 pt-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            {/* the full stacked logo (cream version for the dark footer) */}
            <Link to="/" aria-label={`${site.name} — home`} className="inline-block">
              <img src={site.logo.fullLight} alt="" width="480" height="438" loading="lazy" decoding="async" className="h-24 w-auto sm:h-28" />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-sand/70">{site.tagline}</p>
            <ul className="mt-7 flex gap-3" aria-label="Social media">
              {Object.entries(site.social)
                .filter(([, url]) => url)
                .map(([key, url]) => {
                  const { Icon, label } = socialIcons[key]
                  return (
                    <li key={key}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${site.name} on ${label}`}
                        className="grid size-10 place-items-center rounded-full border border-sand/20 text-sand/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:text-gold-light"
                      >
                        <Icon className="size-[1.05rem]" />
                      </a>
                    </li>
                  )
                })}
            </ul>
          </div>

          <nav aria-label="Quick links" className="lg:col-span-2">
            <h3 className={headCls}>Quick Links</h3>
            <ul className="space-y-3">
              {footerLinks.quick.map((l) => (
                <li key={l.label}>{renderLink(l)}</li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Project" className="lg:col-span-2">
            <h3 className={headCls}>Project</h3>
            <ul className="space-y-3">
              {footerLinks.project.map((l) => (
                <li key={l.label}>{renderLink(l)}</li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <h3 className={headCls}>Contact</h3>
            <address className="space-y-3.5 text-sm not-italic text-sand/80">
              <p className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-light" aria-hidden="true" />
                <span>{fullAddress()}</span>
              </p>
              <p className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-light" aria-hidden="true" />
                <a href={telUrl} className="hover:text-gold-light">
                  {contact.phoneDisplay}
                </a>
              </p>
              <p className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-light" aria-hidden="true" />
                <a href={mailUrl} className="hover:text-gold-light">
                  {contact.email}
                </a>
              </p>
              {whatsappBotUrl && (
                <p className="flex gap-3">
                  <MessageCircle className="mt-0.5 size-4 shrink-0 text-gold-light" aria-hidden="true" />
                  <a href={whatsappBotUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
                    {contact.whatsappBot.label} · {contact.whatsappBot.display}
                  </a>
                </p>
              )}
              <p className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold-light" aria-hidden="true" />
                <span>{contact.hours.display}</span>
              </p>
            </address>
            <MapEmbed className="mt-6 h-40 border border-sand/10" zoom={11} compact label="Load map" />
          </div>
        </div>

        <p className="mt-14 text-center text-sm text-sand/60">{site.seoFooterLine}</p>
        <div className="mt-6 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" aria-hidden="true" />

        <div className="mt-6 flex flex-col gap-3 text-xs text-sand/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}
            {known(legal.reraNumber) && ` · RERA No. ${legal.reraNumber}`}
          </p>
          <ul className="flex gap-6">
            {footerLinks.legal.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="hover:text-gold-light">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-5 max-w-5xl text-[0.7rem] leading-relaxed text-sand/45">
          <strong className="font-semibold text-sand/60">Disclaimer:</strong> {legal.disclaimer}
        </p>
      </div>
      <p className="giant-word -z-10 -mt-6 overflow-hidden px-4 text-center text-[clamp(3.5rem,15.5vw,15rem)] sm:-mt-10" aria-hidden="true">
        Mount Quintaa
      </p>
    </footer>
  )
}
