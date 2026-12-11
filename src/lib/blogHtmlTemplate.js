import { safeHref } from '../components/blog/BlogBlocks.jsx'
import { site } from '../data/config.js'
import { parseTemplate } from './blogTemplate.js'
import { templateLabel } from './blogTemplates.js'

/**
 * "Import from template" (in the browser): reads a finished post in the format of the post's own template,
 * and refuses one written for another.
 *   standard                       export const post = { … }        (lib/blogTemplate.js)
 *   query-fan-out / llm-structure  the template's HTML, <article> … </article>
 * The two HTML templates are told apart by LLM Structure's <div class="quick-answer"> box.
 *
 *   const { post, notes } = parseImport(text, 'llm-structure')   // throws an Error with a readable message
 *
 * The HTML is only read (DOMParser never runs its scripts) and becomes ordinary blocks - none of it is kept.
 */
const QUICK_ANSWER = '.quick-answer'

const isStandard = (source) => /\b(?:const|let|var)\s+post\s*=/.test(source) || source.trim().startsWith('{')
const isHtml = (source) => /<(article|section|div|h[1-6]|p|ul|ol|table)\b/i.test(source)

export function parseImport(source, template) {
  if (isStandard(source)) {
    if (template !== 'standard') throw wrongTemplate('standard', template)
    return parseTemplate(source)
  }
  if (!isHtml(source)) {
    if (template === 'standard') return parseTemplate(source) // (its own message)
    throw new Error('paste the post as HTML, from <article> to </article>.')
  }
  const doc = new DOMParser().parseFromString(source, 'text/html')
  const found = doc.querySelector(QUICK_ANSWER) ? 'llm-structure' : 'query-fan-out'
  if (found !== template) throw wrongTemplate(found, template)
  return readHtml(doc.querySelector('article') || doc.body)
}

function wrongTemplate(found, expected) {
  const why =
    expected === 'llm-structure' && found === 'query-fan-out'
      ? ' An LLM Structure post needs its quick answer box: <div class="quick-answer">.'
      : ''
  const error = new Error(
    `This is in the ${templateLabel(found)} format, but this post uses ${templateLabel(expected)}.${why} To use ${templateLabel(found)}, start a new post with that template.`
  )
  error.wrongTemplate = true
  return error
}

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim()

function readHtml(root) {
  const notes = []
  const content = []
  const faqs = []
  let title = ''
  let inFaqs = false
  let introDone = false

  /** An element's text, with **bold** and [text](address) - the only formatting a post has. */
  const inline = (node) => {
    let out = ''
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) out += child.textContent
      else if (child.nodeType !== Node.ELEMENT_NODE) continue
      else if (child.matches('script, style')) continue
      else if (child.matches('br')) out += ' '
      else if (child.matches('a')) out += link(child)
      else if (child.matches('strong, b')) {
        const bold = clean(inline(child))
        out += bold ? `**${bold}**` : ''
      } else out += inline(child)
    }
    return out
  }
  const link = (a) => {
    const label = clean(a.textContent)
    let href = (a.getAttribute('href') || '').trim()
    if (href === site.url) href = '/'
    else if (href.startsWith(`${site.url}/`)) href = href.slice(site.url.length)
    if (!safeHref(href)) {
      notes.push(`The link “${label}” has no proper address – left as plain text.`)
      return label
    }
    return `[${label.replace(/[[\]]/g, '')}](${href.replace(/\(/g, '%28').replace(/\)/g, '%29')})`
  }
  const text = (node) => clean(inline(node))
  const listItems = (el) => [...el.children].filter((li) => li.matches('li')).map(text).filter(Boolean)

  const addFaqText = (value) => {
    const faq = faqs.at(-1)
    if (!value) return
    if (faq) faq.answer = clean(`${faq.answer} ${value}`)
    else content.push({ type: 'paragraph', text: value })
  }
  const addParagraph = (value) => {
    if (!value) return
    if (inFaqs) return addFaqText(value)
    content.push({ type: introDone ? 'paragraph' : 'intro', text: value })
    introDone = true
  }
  const addImage = (img, caption = '') => {
    const block = { type: 'image', src: img.getAttribute('src') || '', alt: img.getAttribute('alt') || '', caption, credit: '' }
    if (!safeHref(block.src)) return notes.push('An image has no proper address – add it again.')
    if (!block.alt) notes.push('An image has no alt text.')
    content.push(block)
  }

  const read = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return addParagraph(clean(node.textContent))
    if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script, style, template, head')) return
    if (node.matches('h1')) {
      if (!title) title = clean(node.textContent)
    } else if (node.matches('h2')) {
      const heading = clean(node.textContent)
      inFaqs = /^(frequently asked questions|faqs?)\b/i.test(heading)
      introDone = true
      if (!inFaqs && heading) content.push({ type: 'h2', text: heading })
    } else if (node.matches('h3, h4, h5, h6')) {
      const heading = clean(node.textContent)
      if (!heading) return
      if (inFaqs) faqs.push({ question: heading, answer: '' })
      else content.push({ type: 'h3', text: heading })
    } else if (node.matches(QUICK_ANSWER)) {
      const value = text(node).replace(/^\**\s*in short\s*:?\s*\**\s*:?\s*/i, '')
      if (value) content.push({ type: 'answer', text: value })
    } else if (node.matches('ul, ol')) {
      const items = listItems(node)
      if (!items.length) return
      if (inFaqs) addFaqText(items.join('; '))
      else content.push({ type: 'list', items, ordered: node.matches('ol') })
    } else if (node.matches('table')) {
      const rows = [...node.querySelectorAll('tr')].map((tr) => [...tr.children].map(text))
      const hasHead = !!node.querySelector('thead tr, tr:first-child > th:nth-child(2)')
      const headers = hasHead ? rows.shift() || [] : []
      const columns = Math.max(headers.length, ...rows.map((r) => r.length), 1)
      const fill = (row) => [...row, ...Array(columns - row.length).fill('')]
      if (rows.length) content.push({ type: 'table', headers: fill(headers), rows: rows.map(fill) })
    } else if (node.matches('blockquote')) {
      const value = text(node)
      if (value) content.push({ type: 'quote', text: value })
    } else if (node.matches('figure')) {
      const img = node.querySelector('img')
      if (img) addImage(img, clean(node.querySelector('figcaption')?.textContent))
    } else if (node.matches('img')) addImage(node)
    else if (node.matches('p')) {
      node.querySelectorAll('img').forEach((img) => addImage(img))
      addParagraph(text(node))
    } else if (node.matches('article, section, div, main, header, footer, aside, body')) node.childNodes.forEach(read)
    else addParagraph(text(node))
  }
  root.childNodes.forEach(read)

  if (!content.length) throw new Error('there’s no text in it.')

  // "[Takeaway 1]" and the like, still waiting to be written (not a [link](address))
  const all = [title, ...content.flatMap((b) => [b.text, ...(b.items || []), ...(b.headers || []), ...(b.rows || []).flat()]), ...faqs.flatMap((f) => [f.question, f.answer])]
  const left = [...new Set(all.flatMap((s) => String(s || '').match(/\[[^\]]+\](?!\()/g) || []))]
  if (left.length) notes.unshift(`Still to fill in: ${left.slice(0, 8).join(', ')}${left.length > 8 ? ` and ${left.length - 8} more` : ''}.`)
  if (!title) notes.push('No <h1> – add a title.')
  if (faqs.length < 3) notes.push(`Only ${faqs.length} FAQ${faqs.length === 1 ? '' : 's'} – aim for at least 3.`)
  notes.push('This format has no excerpt, category or meta description – add them before publishing.')

  // only what the HTML holds: the excerpt, category, cover… already in the editor stay
  return { post: { ...(title && { title }), content, faqs }, notes: [...new Set(notes)] }
}
