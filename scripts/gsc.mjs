#!/usr/bin/env node
/*
 * Google Search Console, read-only, from the command line - so questions like "how many clicks this week?",
 * "what are people searching?" or "is the Kodathi page on Google?" are answered from Google's own numbers.
 * No packages: the service-account key signs a token (node:crypto), then the Search Console API is called.
 *
 *   node scripts/gsc.mjs overview [days]             clicks, impressions, CTR, position vs the days before,
 *                                                    top searches, top pages, sitemaps (default 28 days)
 *   node scripts/gsc.mjs queries [days] [n]          top searches
 *   node scripts/gsc.mjs pages [days] [n]            top pages
 *   node scripts/gsc.mjs by <dimension> [days] [n]   country | device | date | searchAppearance
 *   node scripts/gsc.mjs query "<text>" [days]       searches containing the text, and which page showed
 *   node scripts/gsc.mjs page <url|/path|home> [days] one page: the searches it showed for
 *   node scripts/gsc.mjs sitemaps                    submitted sitemaps and their status
 *   node scripts/gsc.mjs inspect <url|/path>         is this page on Google? (URL Inspection)
 *   node scripts/gsc.mjs index [n]                   index status of every page in the live sitemap (~1 min;
 *                                                    Google allows 2,000 page checks a day)
 *   node scripts/gsc.mjs sites                       the properties this key can see
 * Add --json to any command for Google's raw answer.
 *
 * One-time setup: run it with no key and it prints the steps. The key lives in .secrets/gsc-key.json
 * (git-ignored - never commit it). Env overrides: GSC_KEY_FILE, GSC_SITE.
 */
import { createSign } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const KEY_FILE = resolve(ROOT, process.env.GSC_KEY_FILE || '.secrets/gsc-key.json')
const SITE = process.env.GSC_SITE || 'https://www.mountquintaa.com/'
const ORIGIN = 'https://www.mountquintaa.com'
const API = 'https://searchconsole.googleapis.com'
const SITE_PATH = `/webmasters/v3/sites/${encodeURIComponent(SITE)}`

const argv = process.argv.slice(2)
const JSON_OUT = argv.includes('--json')
const [cmd = 'overview', ...args] = argv.filter((a) => a !== '--json')

class GscError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/* ── Sign in: a service-account JWT swapped for an access token ── */
let TOKEN, EMAIL
async function token() {
  if (!existsSync(KEY_FILE)) {
    setupHelp()
    process.exit(2)
  }
  let key
  try {
    key = JSON.parse(readFileSync(KEY_FILE, 'utf8'))
  } catch {
    throw new Error(`${relative(ROOT, KEY_FILE)} isn't a valid JSON key - download it again (Google Cloud → the service account → Keys → Add key → JSON).`)
  }
  if (!key.client_email || !key.private_key) throw new Error(`${relative(ROOT, KEY_FILE)} is not a service-account key (no client_email / private_key).`)
  EMAIL = key.client_email
  const aud = key.token_uri || 'https://oauth2.googleapis.com/token'
  const now = Math.floor(Date.now() / 1000)
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  const body = `${part({ alg: 'RS256', typ: 'JWT' })}.${part({ iss: EMAIL, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud, iat: now, exp: now + 3600 })}`
  const jwt = `${body}.${createSign('RSA-SHA256').update(body).sign(key.private_key, 'base64url')}`
  const r = await fetch(aud, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(`Google refused the key (${j.error || r.status}: ${j.error_description || 'no detail'}). If the key or the service account was deleted, make a new key.`)
  return j.access_token
}

async function api(path, body) {
  TOKEN ||= await token()
  const r = await fetch(API + path, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${TOKEN}`, ...(body && { 'content-type': 'application/json' }) },
    body: body && JSON.stringify(body),
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new GscError(r.status, j.error?.message || r.statusText)
  return j
}

/* ── Dates: Search Console counts days in Pacific time; the last 2-3 days are still filling in ── */
const ptToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date())
const addDays = (d, n) => {
  const t = new Date(`${d}T00:00:00Z`)
  t.setUTCDate(t.getUTCDate() + n)
  return t.toISOString().slice(0, 10)
}
/** `days` days ending yesterday (Pacific), or the `days` before that when back = 1. */
const range = (days, back = 0) => {
  const endDate = addDays(ptToday(), -1 - back * days)
  return { startDate: addDays(endDate, -(days - 1)), endDate }
}
const sa = (req) => api(`${SITE_PATH}/searchAnalytics/query`, { dataState: 'all', ...req })

/* ── Output ── */
const num = (x) => Math.round(x).toLocaleString('en-IN')
const pct = (x) => `${(x * 100).toFixed(1)}%`
const pos = (x) => x.toFixed(1)
const signed = (x, f = num) => (x > 0 ? `+${f(x)}` : x < 0 ? `-${f(-x)}` : '0')
const short = (u) => u.replace(ORIGIN, '') || '/'
/** A URL, a path ("/farmland", "farmland") or "home". Git Bash turns "/farmland" into "C:/Program Files/Git/farmland" - undone. */
const toUrl = (x) => {
  if (/^https?:/.test(x)) return x
  if (x === 'home') return `${ORIGIN}/`
  const p = x.replace(/^[A-Za-z]:[\\/](?:.*[\\/])?Git[\\/]?/, '/').replaceAll('\\', '/')
  return `${ORIGIN}${p.startsWith('/') ? '' : '/'}${p}`
}
const when = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '-')
const out = (x) => console.log(JSON.stringify(x, null, 2))

function table(head, rows, indent = '  ') {
  if (!rows.length) return console.log(`${indent}(nothing yet)`)
  const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => String(r[i]).length)))
  const line = (r) => r.map((c, i) => (i === 0 ? String(c).padEnd(w[i]) : String(c).padStart(w[i]))).join('   ')
  console.log(indent + line(head))
  rows.forEach((r) => console.log(indent + line(r)))
}
/** Label - value lines, both left-aligned. */
function kv(rows, indent = '  ') {
  const w = Math.max(...rows.map((r) => r[0].length))
  rows.forEach(([k, v]) => console.log(`${indent}${k.padEnd(w)}   ${v}`))
}
const perfHead = (label) => [label, 'Clicks', 'Shown', 'CTR', 'Position']
const perfRows = (rows = [], key = (k) => k[0]) => rows.map((r) => [key(r.keys), num(r.clicks), num(r.impressions), pct(r.ctr), pos(r.position)])
const fresh = () => console.log('\n(Shown = impressions, times the site appeared in Google. Position: lower is better. The last 2-3 days are still filling in.)')

/* ── Commands ── */
async function overview(days) {
  const now = range(days)
  const before = range(days, 1)
  const [a, b, q, p, sm] = await Promise.all([
    sa(now),
    sa(before),
    sa({ ...now, dimensions: ['query'], rowLimit: 10 }),
    sa({ ...now, dimensions: ['page'], rowLimit: 10 }),
    api(`${SITE_PATH}/sitemaps`),
  ])
  if (JSON_OUT) return out({ period: now, totals: a.rows?.[0] ?? null, before: { period: before, totals: b.rows?.[0] ?? null }, queries: q.rows ?? [], pages: p.rows ?? [], sitemaps: sm.sitemap ?? [] })

  console.log(`Google Search - ${SITE} - last ${days} days (${now.startDate} to ${now.endDate}) vs the ${days} days before\n`)
  const t = a.rows?.[0]
  const o = b.rows?.[0]
  if (!t) console.log('  No search data for this period yet (Google needs a few days after a site is added).')
  else
    table(
      ['', 'Now', 'Before', 'Change'],
      [
        ['Clicks', num(t.clicks), o ? num(o.clicks) : '-', signed(t.clicks - (o?.clicks ?? 0))],
        ['Shown in Google', num(t.impressions), o ? num(o.impressions) : '-', signed(t.impressions - (o?.impressions ?? 0))],
        ['Click rate (CTR)', pct(t.ctr), o ? pct(o.ctr) : '-', o ? `${signed((t.ctr - o.ctr) * 100, (x) => x.toFixed(1))} pts` : '-'],
        ['Avg position', pos(t.position), o ? pos(o.position) : '-', o ? signed(t.position - o.position, pos) : '-'],
      ],
    )
  console.log('\nTop searches')
  table(perfHead('Search'), perfRows(q.rows))
  console.log('\nTop pages')
  table(perfHead('Page'), perfRows(p.rows, (k) => short(k[0])))
  console.log('\nSitemaps')
  printSitemaps(sm.sitemap)
  fresh()
}

async function top(dimension, days, n, label, key) {
  const r = range(days)
  const j = await sa({ ...r, dimensions: [dimension], rowLimit: n })
  if (JSON_OUT) return out({ period: r, rows: j.rows ?? [] })
  console.log(`${label} - last ${days} days (${r.startDate} to ${r.endDate})\n`)
  let rows = j.rows ?? []
  if (dimension === 'date') rows = [...rows].sort((x, y) => x.keys[0].localeCompare(y.keys[0]))
  table(perfHead(label), perfRows(rows, key))
  fresh()
}

async function queryDetail(text, days) {
  const r = range(days)
  const j = await sa({ ...r, dimensions: ['query', 'page'], rowLimit: 100, dimensionFilterGroups: [{ filters: [{ dimension: 'query', operator: 'contains', expression: text }] }] })
  if (JSON_OUT) return out({ period: r, rows: j.rows ?? [] })
  console.log(`Searches containing "${text}" - last ${days} days (${r.startDate} to ${r.endDate})\n`)
  table(['Search', 'Page', 'Clicks', 'Shown', 'CTR', 'Position'], (j.rows ?? []).map((x) => [x.keys[0], short(x.keys[1]), num(x.clicks), num(x.impressions), pct(x.ctr), pos(x.position)]))
  fresh()
}

async function pageDetail(page, days) {
  const url = toUrl(page)
  const r = range(days)
  const filter = { dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'equals', expression: url }] }] }
  const [tot, q] = await Promise.all([sa({ ...r, ...filter }), sa({ ...r, ...filter, dimensions: ['query'], rowLimit: 50 })])
  if (JSON_OUT) return out({ period: r, page: url, totals: tot.rows?.[0] ?? null, queries: q.rows ?? [] })
  console.log(`${url} - last ${days} days (${r.startDate} to ${r.endDate})\n`)
  const t = tot.rows?.[0]
  console.log(t ? `  ${num(t.clicks)} clicks, shown ${num(t.impressions)} times, CTR ${pct(t.ctr)}, avg position ${pos(t.position)}\n` : '  No search data for this page in this period.\n')
  console.log('Searches it showed for')
  table(perfHead('Search'), perfRows(q.rows))
  fresh()
}

function printSitemaps(list = []) {
  if (!list.length) return console.log('  None submitted yet (Search Console → Sitemaps → enter "sitemap.xml" → Submit).')
  table(
    ['Sitemap', 'Submitted', 'Last read by Google', 'Pages', 'Errors', 'Warnings', 'Status'],
    list.map((s) => [
      short(s.path),
      when(s.lastSubmitted),
      when(s.lastDownloaded),
      (s.contents ?? []).reduce((n, c) => n + Number(c.submitted || 0), 0),
      s.errors ?? 0,
      s.warnings ?? 0,
      s.isPending ? 'Waiting for Google' : Number(s.errors) > 0 ? 'Has errors' : 'Success',
    ]),
  )
}

async function sitemaps() {
  const j = await api(`${SITE_PATH}/sitemaps`)
  if (JSON_OUT) return out(j)
  console.log(`Sitemaps for ${SITE}\n`)
  printSitemaps(j.sitemap)
}

const inspectUrl = (u) => api('/v1/urlInspection/index:inspect', { inspectionUrl: toUrl(u), siteUrl: SITE, languageCode: 'en-US' }).then((j) => j.inspectionResult)
const ON_GOOGLE = { PASS: 'Yes', NEUTRAL: 'No', FAIL: 'No - has a problem', VERDICT_UNSPECIFIED: 'Unknown' }

async function inspect(u) {
  const r = await inspectUrl(u)
  if (JSON_OUT) return out(r)
  const s = r.indexStatusResult ?? {}
  console.log(toUrl(u) + '\n')
  kv(
    [
      ['On Google', `${ON_GOOGLE[s.verdict] ?? s.verdict ?? '-'} - ${s.coverageState ?? '-'}`],
      ['Last crawled', when(s.lastCrawlTime)],
      ['Crawled as', s.crawledAs ?? '-'],
      ['Page fetch', s.pageFetchState ?? '-'],
      ['robots.txt', s.robotsTxtState ?? '-'],
      ['Indexing allowed', s.indexingState ?? '-'],
      ['Our canonical', s.userCanonical ?? '-'],
      ["Google's canonical", s.googleCanonical ?? '-'],
      ['In sitemaps', (s.sitemap ?? []).map(short).join(', ') || '-'],
      ['Linked from', (s.referringUrls ?? []).slice(0, 5).map(short).join(', ') || '-'],
      ['Rich results', r.richResultsResult ? `${r.richResultsResult.verdict} - ${(r.richResultsResult.detectedItems ?? []).map((d) => d.richResultType).join(', ')}` : '-'],
    ],
  )
  if (r.inspectionResultLink) console.log(`\nOpen in Search Console: ${r.inspectionResultLink}`)
}

async function indexAll(limit) {
  const xml = await (await fetch(`${ORIGIN}/sitemap.xml`)).text()
  let urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((m) => m[1].replaceAll('&amp;', '&'))
  if (limit) urls = urls.slice(0, limit)
  const results = []
  let next = 0
  const worker = async () => {
    while (next < urls.length) {
      const u = urls[next++]
      try {
        const s = (await inspectUrl(u)).indexStatusResult ?? {}
        results.push({ url: u, state: s.coverageState ?? 'Unknown', verdict: s.verdict, lastCrawl: s.lastCrawlTime })
      } catch (e) {
        if (e.status === 403 || e.status === 429) throw e
        results.push({ url: u, state: `Error: ${e.message}` })
      }
      if (TTY) process.stderr.write(`\r  checked ${results.length}/${urls.length}`)
    }
  }
  const TTY = !JSON_OUT && process.stderr.isTTY
  await Promise.all(Array.from({ length: 4 }, worker))
  if (TTY) process.stderr.write('\r' + ' '.repeat(30) + '\r')
  if (JSON_OUT) return out(results)

  const groups = Object.groupBy(results, (r) => r.state)
  const indexed = results.filter((r) => r.verdict === 'PASS').length
  console.log(`Pages in the sitemap on Google: ${indexed} of ${results.length}\n`)
  table(['Status', 'Pages'], Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => [k, v.length]))
  for (const [state, list] of Object.entries(groups)) {
    if (list.every((r) => r.verdict === 'PASS')) continue
    console.log(`\n${state}`)
    list.map((r) => short(r.url)).sort().forEach((p) => console.log(`  ${p}`))
  }
}

async function sites() {
  const j = await api('/webmasters/v3/sites')
  if (JSON_OUT) return out(j)
  console.log(`Properties this key (${EMAIL}) can see\n`)
  table(['Property', 'Permission'], (j.siteEntry ?? []).map((s) => [s.siteUrl, s.permissionLevel]))
}

/* ── Help, errors ── */
function setupHelp() {
  console.log(`No Search Console key yet (${relative(ROOT, KEY_FILE)}). One-time setup, about 10 minutes in the browser:

  1. console.cloud.google.com → create a project (any name, e.g. "mountquintaa-seo").
  2. APIs & Services → Library → "Google Search Console API" → Enable.
  3. IAM & Admin → Service accounts → Create service account (name: search-console-reader) → Done (no roles).
  4. Open it → Keys → Add key → Create new key → JSON. A .json file downloads.
  5. Save that file as ${KEY_FILE}
     (the .secrets folder is git-ignored - it never goes to GitHub).
  6. Search Console → Settings → Users and permissions → Add user → the service account's email
     (ends in .iam.gserviceaccount.com) → Permission: Restricted.`)
}

async function explain(e) {
  if (!(e instanceof GscError)) return console.error(e.message)
  if (/has not been used|is disabled|not enabled/i.test(e.message))
    return console.error('The Search Console API is switched off in the Google Cloud project: APIs & Services → Library → "Google Search Console API" → Enable, wait a minute, try again.')
  if (e.status === 429) return console.error(`Google's limit is used up for now (page checks: 2,000 a day, 600 a minute). Try again later.\n(Google said: ${e.message})`)
  if (e.status === 403) {
    console.error(`This key can't see ${SITE}. Search Console → Settings → Users and permissions → Add user → ${EMAIL} (Restricted is enough).\n(Google said: ${e.message})`)
    try {
      const j = await api('/webmasters/v3/sites')
      const list = (j.siteEntry ?? []).map((s) => `${s.siteUrl} (${s.permissionLevel})`)
      console.error(list.length ? `It can see: ${list.join(', ')} - set GSC_SITE to one of these if that's the right one.` : 'It cannot see any property yet.')
    } catch {}
    return
  }
  console.error(`Search Console API error ${e.status}: ${e.message}`)
}

const int = (x, d) => {
  if (x === undefined) return d
  const n = Number(x)
  if (!Number.isInteger(n) || n < 1) throw new Error(`"${x}" should be a whole number`)
  return n
}
const DIMS = { query: 'Search', page: 'Page', country: 'Country', device: 'Device', date: 'Date', searchAppearance: 'Appearance' }

try {
  switch (cmd) {
    case 'overview':
      await overview(int(args[0], 28))
      break
    case 'queries':
      await top('query', int(args[0], 28), int(args[1], 25), 'Search')
      break
    case 'pages':
      await top('page', int(args[0], 28), int(args[1], 25), 'Page', (k) => short(k[0]))
      break
    case 'by':
      if (!DIMS[args[0]]) throw new Error(`by: one of ${Object.keys(DIMS).join(', ')}`)
      await top(args[0], int(args[1], 28), int(args[2], args[0] === 'date' ? 500 : 25), DIMS[args[0]], args[0] === 'page' ? (k) => short(k[0]) : undefined)
      break
    case 'query':
      if (!args[0]) throw new Error('query: give the words to look for, e.g. query "farm land"')
      await queryDetail(args[0], int(args[1], 28))
      break
    case 'page':
      if (!args[0]) throw new Error('page: give a URL or a path, e.g. page /farmland')
      await pageDetail(args[0], int(args[1], 28))
      break
    case 'sitemaps':
      await sitemaps()
      break
    case 'inspect':
      if (!args[0]) throw new Error('inspect: give a URL or a path, e.g. inspect /farmland')
      await inspect(args[0])
      break
    case 'index':
      await indexAll(args[0] && int(args[0]))
      break
    case 'sites':
      await sites()
      break
    case 'setup':
      setupHelp()
      break
    default:
      console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^#!.*\n\/\*\n?/, '').replace(/^ \* ?/gm, ''))
  }
} catch (e) {
  await explain(e)
  process.exit(1)
}
