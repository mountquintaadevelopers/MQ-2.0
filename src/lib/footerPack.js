/**
 * The footer's "Farmland near Bangalore" links travel to every page as one short text, not a list of objects.
 * The whole list is in every page's HTML (the footer picks each page's 32 links in the browser, from the page
 * address); as objects it was ~36 KB of every page, packed it is ~11 KB (lighter pages, less transfer on the
 * free Vercel plan). pack() runs on the server (pseo/build.js), unpack() in the footer - same result either way.
 *
 *   ids     group and locality ids, '|' between them - the rows below refer to them by number (base 36)
 *   links   one row a link:  path|label|sector|group|locality|top
 *           (path is left empty when it is /farmland-near/ + the label as a slug - most of them)
 *   ctx     one row a page that is not in the list:  path|group|locality
 * Paths under /farmland-near/ are written without that prefix.
 */
const NEAR = '/farmland-near/'
const slugOf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const short = (h) => (h.startsWith(NEAR) ? h.slice(NEAR.length) : h)
const long = (p) => (p.startsWith('/') ? p : NEAR + p)
const safe = (s) => {
  if (/[|\n]/.test(String(s))) throw new Error(`footerPack: "${s}" has a | or a line break`)
  return s
}

export function pack({ title, sectors, links, ctx }) {
  const ids = []
  const num = (id) => {
    if (id == null) return ''
    let i = ids.indexOf(id)
    if (i < 0) i = ids.push(safe(id)) - 1
    return i.toString(36)
  }
  const rows = links.map((l) =>
    [l.h === NEAR + slugOf(l.l) ? '' : safe(short(l.h)), safe(l.l), l.g, num(l.a), num(l.s), l.t ? 1 : ''].join('|')
  )
  const rest = Object.entries(ctx).map(([h, [a, s]]) => [safe(short(h)), num(a), num(s)].join('|'))
  return { title, sectors, ids: ids.join('|'), links: rows.join('\n'), ctx: rest.join('\n') }
}

export function unpack(p) {
  if (!p?.links) return null
  const ids = p.ids.split('|')
  const id = (x) => (x ? ids[parseInt(x, 36)] : undefined)
  const links = p.links.split('\n').map((row) => {
    const [h, l, g, a, s, t] = row.split('|')
    return { h: h ? long(h) : NEAR + slugOf(l), l, g: +g, a: id(a), s: id(s), t: t ? 1 : undefined }
  })
  const ctx = Object.fromEntries(
    p.ctx
      .split('\n')
      .filter(Boolean)
      .map((row) => {
        const [h, a, s] = row.split('|')
        return [long(h), [id(a), id(s) ?? null]]
      })
  )
  return { title: p.title, sectors: p.sectors, links, ctx }
}
