import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { socialIcons } from '../ui/BrandIcons.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { footerLinks, fullAddress, known, site } from '../../data/config.js'
import { mailUrl, telUrl } from '../../lib/links.js'

/**
 * Site footer - shared by every page. Name, address and phone come from one config entry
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
      <Link href={l.to} className={linkCls}>
        {l.label}
      </Link>
    )

  return (
    <footer className="grain relative isolate bg-forest-deep text-sand" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Site footer
      </h2>
      <div className="container-luxe relative z-10 pb-8 pt-12 sm:pt-20">
        {/* phones: everything centred - brand, then the two link lists side by side, then contact */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="col-span-2 max-md:text-center md:col-span-1 lg:col-span-4">
            {/* the full stacked logo (cream version for the dark footer) */}
            <Link href="/" aria-label={`${site.name} - home`} className="inline-block">
              <img src={site.logo.fullLight} alt="" width="480" height="438" loading="lazy" decoding="async" className="h-16 w-auto sm:h-28" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-sand/70 max-md:mx-auto sm:mt-6">{site.tagline}</p>
            <ul className="mt-5 flex gap-3 max-md:justify-center sm:mt-7" aria-label="Social media">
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

          <nav aria-label="Quick links" className="max-md:flex max-md:justify-center lg:col-span-2">
            {/* phones: the column sits centred in its half, its heading and links lined up on the left */}
            <div>
              <h3 className={headCls}>Quick Links</h3>
              <ul className="space-y-3">
                {footerLinks.quick.map((l) => (
                  <li key={l.label}>{renderLink(l)}</li>
                ))}
              </ul>
            </div>
          </nav>

          <nav aria-label="Project" className="max-md:flex max-md:justify-center lg:col-span-2">
            {/* phones: the column sits centred in its half, its heading and links lined up on the left */}
            <div>
              <h3 className={headCls}>Project</h3>
              <ul className="space-y-3">
                {footerLinks.project.map((l) => (
                  <li key={l.label}>{renderLink(l)}</li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="col-span-2 max-md:text-center md:col-span-1 lg:col-span-4">
            <h3 className={headCls}>Contact</h3>
            <address className="space-y-3.5 text-sm not-italic text-sand/80">
              <p className="flex gap-3 max-md:block">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold-light max-md:mr-2 max-md:mt-0 max-md:inline max-md:align-[-3px]" aria-hidden="true" />
                <span>{fullAddress()}</span>
              </p>
              <p className="flex gap-3 max-md:block">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold-light max-md:mr-2 max-md:mt-0 max-md:inline max-md:align-[-3px]" aria-hidden="true" />
                <a href={telUrl} className="hover:text-gold-light">
                  {contact.phoneDisplay}
                </a>
              </p>
              <p className="flex gap-3 max-md:block">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold-light max-md:mr-2 max-md:mt-0 max-md:inline max-md:align-[-3px]" aria-hidden="true" />
                <a href={mailUrl} className="hover:text-gold-light">
                  {contact.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div className="mt-10 h-px bg-gradient-to-r sm:mt-14 from-transparent via-gold/50 to-transparent" aria-hidden="true" />

        <div className="mt-6 flex flex-col gap-3 text-xs text-sand/60 max-md:items-center max-md:text-center sm:mt-8 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}
            {known(legal.reraNumber) && ` - RERA No. ${legal.reraNumber}`}
          </p>
        </div>
      </div>
      {/* the wordmark: sized from the footer's own width, so it fits edge to edge on every screen */}
      <div className="giant-wrap -z-10 mt-6 sm:mt-12" aria-hidden="true">
        <p className="giant-word text-center">Mount Quintaa</p>
      </div>
    </footer>
  )
}
