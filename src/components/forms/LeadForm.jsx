import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, CircleCheck, Loader2 } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { FormField, Honeypot } from '../ui/FormField.jsx'
import { validateLead, normalisePhone } from '../../lib/validation.js'
import { submitLead } from '../../lib/submitLead.js'
import { todayISO } from '../../lib/format.js'
import { useToast } from '../../context/ToastContext.jsx'
import { consentText, formOptions } from '../../data/config.js'

/**
 * LeadForm — the ONE form component used everywhere.
 *
 *   Site visit (inline CTA):  <LeadForm formType="siteVisit" fields={VISIT_FIELDS} tone="dark" />
 *   Brochure / price sheet:   <LeadForm formType="brochure" fields={SHORT_FIELDS} onSuccess={download} success={<Thanks/>} />
 *   Plot enquiry:             <LeadForm formType="plotEnquiry" fields={[...SHORT_FIELDS, 'plot']} initial={{ plot: 'Plot 7' }} />
 *
 * Validation, loading state, honeypot, success toast and GA4/Meta "Lead" events are built in
 * (events fire from lib/submitLead.js).
 */
export const SHORT_FIELDS = ['name', 'phone', 'email', 'budget']
export const VISIT_FIELDS = ['name', 'phone', 'email', 'budget', 'date', 'visitors', 'interest', 'callback']

const EMPTY = { name: '', phone: '', email: '', budget: '', plot: '', date: '', visitors: '2', interest: '', callback: true, company: '' }

export function LeadForm({
  formType,
  fields = SHORT_FIELDS,
  submitLabel = 'Submit',
  tone = 'light',
  initial = {},
  layout = 'stack', // 'stack' | 'grid' (two columns from sm)
  onSuccess,
  success, // node rendered instead of the form after success; default = inline thank-you
  toastMessage = { title: 'Thank you — request received', message: 'Our team will call you shortly.' },
}) {
  const toast = useToast()
  const [values, setValues] = useState({ ...EMPTY, ...initial })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | done
  const [minDate, setMinDate] = useState(undefined) // set after mount → no hydration mismatch
  const dark = tone === 'dark'
  const has = (f) => fields.includes(f)

  useEffect(() => setMinDate(todayISO()), [])

  const set = (key) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setValues((s) => ({ ...s, [key]: v }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validateLead(values, fields)
    setErrors(errs)
    if (Object.keys(errs).length) {
      e.currentTarget.querySelector('[aria-invalid="true"]')?.focus()
      return
    }
    setStatus('submitting')
    const payload = { name: values.name.trim(), phone: normalisePhone(values.phone), company: values.company }
    for (const f of fields)
      if (!['name', 'phone'].includes(f))
        payload[f === 'plot' ? 'plotId' : f] = typeof values[f] === 'string' ? values[f].trim() : values[f]
    try {
      await submitLead(formType, payload)
      setStatus('done')
      toast(toastMessage)
      onSuccess?.(values)
    } catch (err) {
      console.error(err)
      setStatus('idle')
      toast({ tone: 'error', title: 'Could not send your details', message: 'Please try again, or call us directly.' })
    }
  }

  if (status === 'done') {
    if (success) return success
    return (
      <div className={`animate-pop-in py-6 text-center ${dark ? 'text-sand' : 'text-forest'}`} role="status">
        <CircleCheck
          className={`mx-auto mb-4 size-12 ${dark ? 'text-gold-light' : 'text-gold-dark'}`}
          strokeWidth={1.25}
          aria-hidden="true"
        />
        <p className="display text-3xl">Thank you, {values.name.trim().split(' ')[0]}.</p>
        <p className={`mx-auto mt-3 max-w-sm text-sm leading-relaxed ${dark ? 'text-sand/80' : 'text-stone'}`}>
          {values.date
            ? `We’ve noted your visit for ${new Date(`${values.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}. We’ll call to confirm the time and share directions.`
            : 'Our team will call you shortly to confirm the details.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setValues({ ...EMPTY, ...initial })
            setStatus('idle')
          }}
          className={`mt-6 text-sm font-semibold underline underline-offset-4 ${dark ? 'text-gold-light' : 'text-gold-dark'}`}
        >
          Submit another request
        </button>
      </div>
    )
  }

  const grid = layout === 'grid'
  const full = grid ? 'sm:col-span-2' : ''

  return (
    <form onSubmit={handleSubmit} noValidate className="relative">
      <Honeypot value={values.company} onChange={set('company')} />
      <div className={`grid gap-4 ${grid ? 'sm:grid-cols-2' : ''}`}>
        <FormField
          tone={tone}
          label="Full Name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={set('name')}
          error={errors.name}
          required
        />
        <FormField
          tone={tone}
          label="Phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          value={values.phone}
          onChange={set('phone')}
          error={errors.phone}
          required
        />
        {has('email') && (
          <FormField
            tone={tone}
            label="Email"
            optional
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={set('email')}
            error={errors.email}
          />
        )}
        {has('budget') && (
          <FormField
            tone={tone}
            as="select"
            label="Budget"
            name="budget"
            value={values.budget}
            onChange={set('budget')}
            error={errors.budget}
            required
          >
            <option value="" disabled className="text-charcoal">
              Select a range
            </option>
            {formOptions.budget.map((b) => (
              <option key={b} value={b} className="text-charcoal">
                {b}
              </option>
            ))}
          </FormField>
        )}
        {has('plot') && <FormField tone={tone} label="Plot No." name="plot" value={values.plot} onChange={set('plot')} className={full} />}
        {has('date') && (
          <FormField
            tone={tone}
            label="Preferred Visit Date"
            optional
            name="date"
            type="date"
            min={minDate}
            value={values.date}
            onChange={set('date')}
            error={errors.date}
          />
        )}
        {has('visitors') && (
          <FormField tone={tone} as="select" label="Number of Visitors" name="visitors" value={values.visitors} onChange={set('visitors')}>
            {formOptions.visitors.map((n) => (
              <option key={n} value={n} className="text-charcoal">
                {n} {n === '1' ? 'person' : 'people'}
              </option>
            ))}
          </FormField>
        )}
        {has('interest') && (
          <FormField
            tone={tone}
            as="select"
            label="Interested In"
            optional
            name="interest"
            value={values.interest}
            onChange={set('interest')}
            className={full}
          >
            <option value="" className="text-charcoal">
              Select one
            </option>
            {formOptions.interestedIn.map((o) => (
              <option key={o} value={o} className="text-charcoal">
                {o}
              </option>
            ))}
          </FormField>
        )}
      </div>

      {has('callback') && (
        <label className={`mt-5 flex cursor-pointer items-center gap-3 text-sm ${dark ? 'text-sand/90' : 'text-charcoal'}`}>
          <input type="checkbox" checked={values.callback} onChange={set('callback')} className="size-4 shrink-0 accent-[#b5a285]" />
          I’d like a callback
        </label>
      )}

      <Button
        type="submit"
        size="lg"
        className="mt-6 w-full"
        icon={status === 'submitting' ? undefined : ArrowRight}
        disabled={status === 'submitting'}
      >
        {status === 'submitting' ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending…
          </span>
        ) : (
          submitLabel
        )}
      </Button>

      <p className={`mt-4 text-xs leading-relaxed ${dark ? 'text-sand/65' : 'text-stone'}`}>
        {consentText}{' '}
        <Link to="/privacy-policy" className="underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  )
}
