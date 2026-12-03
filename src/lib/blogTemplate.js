import { BLOCK_TYPES, cleanSyndication, slugify } from './blogSeo.js'
import { blog } from '../data/config.js'

/**
 * "Import from template": reads a post written as
 *     export const post = { slug: '…', title: '…', content: [ { type: 'h2', text: '…' }, … ], … }
 * WITHOUT running it as code - a small reader for JavaScript object literals (strings in ' " or `,
 * numbers, true / false / null, arrays, objects, comments and trailing commas). Anything else is an error.
 *
 *   const { post, notes } = parseTemplate(text)   // notes = things to check, in plain words
 *   (throws an Error with a readable message when the text can't be read)
 */

function readLiteral(source) {
  let i = 0
  const fail = (msg) => {
    const line = source.slice(0, i).split('\n').length
    throw new Error(`${msg} (line ${line})`)
  }
  const skip = () => {
    for (;;) {
      if (/\s/.test(source[i] || '')) i++
      else if (source.startsWith('//', i)) i = source.indexOf('\n', i) === -1 ? source.length : source.indexOf('\n', i)
      else if (source.startsWith('/*', i)) {
        const end = source.indexOf('*/', i + 2)
        if (end === -1) fail('A comment is never closed')
        i = end + 2
      } else return
    }
  }
  const string = () => {
    const quote = source[i++]
    let out = ''
    while (i < source.length && source[i] !== quote) {
      let ch = source[i++]
      if (ch === '\\') {
        const next = source[i++]
        const map = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0' }
        if (next === 'u') {
          const hex = source.slice(i, i + 4)
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) fail('A \\u escape is not valid')
          out += String.fromCharCode(parseInt(hex, 16))
          i += 4
          continue
        }
        if (next === '\n') continue // line continuation
        ch = map[next] ?? next
      } else if (quote === '`' && ch === '$' && source[i] === '{') fail('Template ${…} expressions are not allowed – write the text out')
      out += ch
    }
    if (source[i] !== quote) fail('A piece of text is never closed')
    i++
    return out
  }
  const value = () => {
    skip()
    const ch = source[i]
    if (ch === '{') return object()
    if (ch === '[') return array()
    if (ch === '"' || ch === "'" || ch === '`') return string()
    const num = /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(source.slice(i))
    if (num) {
      i += num[0].length
      return Number(num[0])
    }
    for (const [word, v] of [
      ['true', true],
      ['false', false],
      ['null', null],
      ['undefined', null],
    ]) {
      if (source.startsWith(word, i) && !/[\w$]/.test(source[i + word.length] || '')) {
        i += word.length
        return v
      }
    }
    fail(`Unexpected "${source.slice(i, i + 12).split('\n')[0]}"`)
  }
  const array = () => {
    i++
    const out = []
    for (;;) {
      skip()
      if (source[i] === ']') {
        i++
        return out
      }
      out.push(value())
      skip()
      if (source[i] === ',') i++
      else if (source[i] !== ']') fail('Expected , or ] in a list')
    }
  }
  const object = () => {
    i++
    const out = {}
    for (;;) {
      skip()
      if (source[i] === '}') {
        i++
        return out
      }
      let key
      if (source[i] === '"' || source[i] === "'") key = string()
      else {
        const m = /^[A-Za-z_$][\w$]*/.exec(source.slice(i))
        if (!m) fail('Expected a field name')
        key = m[0]
        i += key.length
      }
      skip()
      if (source[i] !== ':') fail(`Expected : after "${key}"`)
      i++
      out[key] = value()
      skip()
      if (source[i] === ',') i++
      else if (source[i] !== '}') fail('Expected , or } in an object')
    }
  }

  const result = value()
  skip()
  if (source[i] === ';') i++
  skip()
  if (i < source.length) fail('Unexpected text after the post')
  return result
}

const text = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v))
const pick = (o, ...keys) => keys.map((k) => o[k]).find((v) => v !== undefined)

export function parseTemplate(source) {
  const match = /(?:export\s+)?(?:const|let|var)\s+post\s*=\s*/.exec(source)
  const body = (match ? source.slice(match.index + match[0].length) : source).trim()
  if (!body.startsWith('{')) throw new Error('Paste a post written as: export const post = { … }')
  const raw = readLiteral(body)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('The post must be an object: { slug, title, … }')

  const notes = []
  const content = []
  const blocks = pick(raw, 'content', 'blocks') || []
  ;(Array.isArray(blocks) ? blocks : []).forEach((b, n) => {
    const type = b?.type
    if (!BLOCK_TYPES.includes(type)) {
      notes.push(`Block ${n + 1} (“${type || 'no type'}”) isn’t a known block type – left out.`)
      return
    }
    if (type === 'list') content.push({ type, items: (b.items || []).map(text), ordered: !!b.ordered })
    else if (type === 'table') content.push({ type, headers: (b.headers || []).map(text), rows: (b.rows || []).map((r) => (r || []).map(text)) })
    else if (type === 'image') {
      const block = { type, src: text(b.src), alt: text(b.alt), caption: text(b.caption), credit: text(b.credit) }
      if (!block.alt) notes.push(`Image ${n + 1} has no alt text.`)
      if (block.src && !block.src.startsWith('/') && !block.src.startsWith('https://')) notes.push(`Image ${n + 1}: its address isn’t a web address – upload it again.`)
      content.push(block)
    } else if (type === 'services')
      content.push({ type, items: (b.items || []).map((s) => ({ slug: text(s?.slug), name: text(s?.name), reason: text(s?.reason) })) })
    else if (type === 'cta') content.push({ type, text: text(b.text), buttonText: text(b.buttonText), buttonLink: text(b.buttonLink) })
    else content.push({ type, text: text(b.text) })
  })

  const faqs = (pick(raw, 'faqs', 'faq') || []).map((f) => ({ question: text(f?.question ?? f?.q), answer: text(f?.answer ?? f?.a) }))
  const category = text(pick(raw, 'category'))
  const known = blog.categories.find((c) => c.value === category || c.label.toLowerCase() === category.toLowerCase())
  if (category && !known) notes.push(`The category “${category}” isn’t in the list – choose one.`)
  if (!category) notes.push('No category – choose one.')

  const slug = text(pick(raw, 'slug'))
  const cover = text(pick(raw, 'coverImage', 'cover_image_url', 'cover', 'image'))
  const coverAlt = text(pick(raw, 'coverImageAlt', 'cover_image_alt', 'coverAlt', 'imageAlt'))
  if (cover && !coverAlt) notes.push('The cover image has no alt text.')
  if (cover && !cover.startsWith('/') && !cover.startsWith('https://')) notes.push('The cover image address isn’t a web address – upload it again.')
  if (slug && slugify(slug) !== slug) notes.push(`The address “${slug}” was tidied to “${slugify(slug)}”.`)
  if (faqs.length < 3) notes.push(`Only ${faqs.length} FAQ${faqs.length === 1 ? '' : 's'} – aim for 4–6.`)
  if (!content.some((b) => b.type === 'cta')) notes.push('No CTA block – end the post with one.')

  const tags = pick(raw, 'tags', 'keywords')
  const post = {
    slug: slug ? slugify(slug) : '',
    title: text(pick(raw, 'title')),
    excerpt: text(pick(raw, 'excerpt', 'description', 'summary')),
    category: known?.value || '',
    tags: Array.isArray(tags) ? tags.map(text).filter(Boolean) : typeof tags === 'string' ? tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    featured: !!pick(raw, 'featured'),
    author_name: text(pick(raw, 'author', 'authorName', 'author_name')) || blog.defaultAuthor,
    cover_image_url: cover,
    cover_image_alt: coverAlt,
    meta_title: text(pick(raw, 'metaTitle', 'meta_title', 'seoTitle')),
    meta_description: text(pick(raw, 'metaDescription', 'meta_description', 'seoDescription')),
    main_keyword: text(pick(raw, 'mainKeyword', 'main_keyword', 'keyword', 'focusKeyword')),
    content,
    faqs,
    // "Also published on": [{ platform, url }] or plain links ['https://medium.com/…', …]
    syndication: cleanSyndication(
      (pick(raw, 'syndication', 'alsoPublishedOn', 'alsoOn', 'crossPosts') || []).map((s) => (typeof s === 'string' ? { url: s } : s))
    ),
  }
  return { post, notes }
}
