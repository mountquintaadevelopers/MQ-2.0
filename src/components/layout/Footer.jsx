import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { useMemo } from 'react'
import { usePathname } from 'next/navigation'
import { Mail, MapPin, Phone } from 'lucide-react'
import { socialIcons } from '../ui/BrandIcons.jsx'
import { useLeadModal } from '../../context/LeadModalContext.jsx'
import { footerLinks, fullAddress, known, site } from '../../data/config.js'
import { mailUrl, telUrl } from '../../lib/links.js'
import { unpack } from '../../lib/footerPack.js'

/**
 * Site footer - shared by every page. Name, address and phone come from one config entry
 * (NAP consistency for local SEO). No "#" links.
 * Below the columns, "Farmland near Bangalore": eight sectors ("From your side of Bangalore", "Near where you
 * work"…), four links each - in every sector the four most related to the page being read (its own locality
 * and side of Bangalore first; on a search page, the pages for the same search), elsewhere the most-searched.
 * Picked from the page address, so the links are in the server-rendered HTML too. Four sectors a row on
 * laptops, two below; left-aligned.
 */
const PER_SECTOR = 4

/** Where a page belongs: [group, locality] - from its own link, or (pages kept out of Google, the hub) ctx. */
const contextOf = (places, path) => {
  const own = places.links.find((l) => l.h === path)
  return own ? [own.a, own.s] : places.ctx[path]
}

/** Each sector's four links most related to `path`: same locality (4), same group (2), a main area (1); ties
 *  keep the list order (most-searched first). Never the page itself. */
function sectorLinks(places, path) {
  const me = contextOf(places, path)
  const [group, locality] = me && me[0] !== 'hub' ? me : []
  return places.sectors
    .map((title, g) => ({
      title,
      links: places.links
        .map((l, i) => ({ l, i, score: (locality && l.s === locality ? 4 : 0) + (group && l.a === group ? 2 : 0) + (l.t ? 1 : 0) }))
        .filter((x) => x.l.g === g && x.l.h !== path)
        .sort((x, y) => y.score - x.score || x.i - y.i)
        .slice(0, PER_SECTOR)
        .map((x) => x.l),
    }))
    .filter((s) => s.links.length)
}

export function Footer({ places: packed }) {
  const pathname = usePathname()
  // the links come packed into one short text (lib/footerPack.js) - it is in every page's HTML
  const places = useMemo(() => unpack(packed), [packed])
  const sectors = places?.links?.length ? sectorLinks(places, pathname) : []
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
      <div className="ft-pad container-luxe relative z-10 pb-8 pt-12 sm:pt-20">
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

          <nav aria-label="Quick links" className="lg:col-span-2">
            {/* phones: starts at the footer's 20px edge, in line with "Popular searches" below */}
            <div>
              <h3 className={headCls}>Quick Links</h3>
              <ul className="space-y-3">
                {footerLinks.quick.map((l) => (
                  <li key={l.label}>{renderLink(l)}</li>
                ))}
              </ul>
            </div>
          </nav>

          <nav aria-label="Project" className="lg:col-span-2">
            {/* phones: starts at the left of its half */}
            <div>
              <h3 className={headCls}>Project</h3>
              <ul className="space-y-3">
                {footerLinks.project.map((l) => (
                  <li key={l.label}>{renderLink(l)}</li>
                ))}
              </ul>
            </div>
          </nav>

          {/* phones too: left-aligned on the footer's 20px edge, each icon beside its line */}
          <div className="col-span-2 md:col-span-1 lg:col-span-4">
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
            </address>
          </div>
        </div>

        {sectors.length > 0 && (
          <nav aria-labelledby="footer-places" className="mt-12 sm:mt-16">
            <p className="mb-1.5 font-sans text-[10.7px] font-semibold uppercase tracking-[0.22em] text-gold-light">
              {contextOf(places, pathname) && pathname !== '/farmland' ? 'Related searches' : 'Popular searches'}
            </p>
            <h3 id="footer-places" className="font-hero text-[20.7px] font-medium tracking-[-0.01em] text-sand [font-size-adjust:none] [word-spacing:2px] sm:text-[28.3px]">
              {places.title}
            </h3>
            {/* eight sectors, four links each: 4 a row on laptops, 2 below - all left-aligned */}
            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:mt-8 lg:grid-cols-4 lg:gap-x-10 lg:gap-y-10">
              {sectors.map((s) => (
                <div key={s.title}>
                  {/* Poppins at its normal spacing - the global h4 (tight heading face, shrunk) squashed the words */}
                  <h4 className="mb-3 font-sans text-sm font-semibold tracking-normal text-sand [font-size-adjust:none]">{s.title}</h4>
                  <ul className="space-y-2.5">
                    {s.links.map((l) => (
                      <li key={l.h}>
                        <Link href={l.h} className={linkCls}>
                          {l.l}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        )}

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
