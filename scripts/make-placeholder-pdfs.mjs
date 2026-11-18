/**
 * Generates minimal, valid one-page placeholder PDFs into /public/downloads.
 * Run: node scripts/make-placeholder-pdfs.mjs
 * Replace the generated files with the real brochure / price sheet before launch
 * (keep the same filenames, or update `downloads` in src/data/site.js).
 */
import { writeFileSync, mkdirSync } from 'node:fs'

function makePdf(lines) {
  const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
  const text = lines
    .map((l, i) => `BT /F1 ${i === 0 ? 22 : 12} Tf 72 ${740 - i * 28} Td (${esc(l)}) Tj ET`)
    .join('\n')
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(text)} >>\nstream\n${text}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets = []
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(out))
    out += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = Buffer.byteLength(out)
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return out
}

mkdirSync('public/downloads', { recursive: true })
writeFileSync(
  'public/downloads/mount-quintaa-brochure.pdf',
  makePdf(['Mount Quintaa - Brochure', 'PLACEHOLDER FILE', 'Replace with the final brochure PDF before launch.'])
)
writeFileSync(
  'public/downloads/mount-quintaa-price-sheet.pdf',
  makePdf(['Mount Quintaa - Phase 1 Price Sheet', 'PLACEHOLDER FILE', 'Replace with the final price sheet PDF before launch.'])
)
console.log('Placeholder PDFs written to public/downloads/')
