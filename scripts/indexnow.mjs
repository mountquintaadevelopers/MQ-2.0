#!/usr/bin/env node
/*
 * IndexNow: tells Bing (and Yandex, Seznam, Naver - they share it) that pages changed, so they re-read them in
 * minutes instead of weeks. Bing's index is what ChatGPT search and Microsoft Copilot answer from.
 * Google does not use IndexNow - for Google, the sitemap and Search Console do this.
 *
 *   node scripts/indexnow.mjs                    every page in the live sitemap (after a big change)
 *   node scripts/indexnow.mjs /farmland /blog/x   just these pages (after editing a few)
 *
 * Run it AFTER the change is live on the website (pushed and deployed) - Bing fetches the pages straight away.
 * The key is public on purpose: Bing checks that https://www.mountquintaa.com/<key>.txt holds it, which proves
 * the site is ours. A new key = a new file in /public with the key as its name and its only content.
 */
const SITE = 'https://www.mountquintaa.com'
const KEY = 'cf992f722256836e07035145b5ce4c66'

const args = process.argv.slice(2)
let urls
if (args.length) {
  // Git Bash turns "/farmland" into "C:/Program Files/Git/farmland" - undone
  urls = args.map((a) => (a.startsWith('http') ? a : SITE + '/' + a.replace(/^[A-Za-z]:[\\/](?:.*[\\/])?Git[\\/]?/, '').replace(/^\/+/, '')))
} else {
  const xml = await (await fetch(`${SITE}/sitemap.xml`)).text()
  urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
}
const keyOk = (await (await fetch(`${SITE}/${KEY}.txt`)).text()).trim() === KEY
if (!keyOk) {
  console.error(`The key file ${SITE}/${KEY}.txt is not live yet - push and deploy first, then run this again.`)
  process.exit(1)
}
// up to 10,000 addresses a request
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls.slice(0, 10000) }),
})
const meaning = { 200: 'accepted', 202: 'accepted (the key is being checked)', 400: 'bad request', 403: 'key not valid for this site', 422: 'an address is not on this site', 429: 'too many requests - try later' }
console.log(`${urls.length} page(s) sent to IndexNow: ${res.status} ${meaning[res.status] || res.statusText}`)
if (res.status >= 300) process.exit(1)
