import { Trash2 } from 'lucide-react'
import { BlogTextField } from './BlogTextField.jsx'

/** The post's FAQs - shown at the end of the post, and to Google as FAQ results. faqs = [{ question, answer }]. */
export function FaqEditor({ faqs, onChange, where = 'at the end of the post' }) {
  const set = (i, changes) => onChange(faqs.map((f, n) => (n === i ? { ...f, ...changes } : f)))
  return (
    <section className="blog-editor-section" aria-labelledby="blog-faqs-heading">
      <h2 id="blog-faqs-heading" className="blog-editor-section-title">
        FAQs
      </h2>
      <p className="blog-field-hint">Shown {where} – and to Google as FAQ results. Aim for 4–6.</p>
      <div className="grid gap-3">
        {faqs.map((faq, i) => (
          <div key={i} className="blog-faq-row">
            <div className="grid flex-1 gap-2">
              <label className="blog-field">
                <span className="blog-field-label">Question {i + 1}</span>
                <input className="dash-input" value={faq.question} placeholder="A question people ask?" onChange={(e) => set(i, { question: e.target.value })} />
              </label>
              <BlogTextField label="Answer" rows={2} value={faq.answer} placeholder="Short answer." onChange={(answer) => set(i, { answer })} />
            </div>
            <button type="button" className="dash-icon-button" onClick={() => onChange(faqs.filter((_, n) => n !== i))} aria-label={`Remove question ${i + 1}`}>
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <button type="button" className="dash-button dash-button-secondary dash-button-small w-full" onClick={() => onChange([...faqs, { question: '', answer: '' }])}>
        + Add a question
      </button>
    </section>
  )
}
