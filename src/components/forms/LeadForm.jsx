import { useEffect, useState } from 'react'
import Link from '@/components/ui/Link.jsx' // no prefetch on scroll - fetched on hover / touch (Vercel free plan)
import { CircleCheck, Loader2 } from 'lucide-react'
import { Button } from '../ui/Button.jsx'
import { FormField, Honeypot } from '../ui/FormField.jsx'
import { validateLead, normalisePhone } from '../../lib/validation.js'
import { submitLead } from '../../lib/submitLead.js'
import { getVisitRequest, saveVisitRequest } from '../../lib/visitRequest.js'
import { todayISO } from '../../lib/format.js'
import { useToast } from '../../context/ToastContext.jsx'
import { consentText, formOptions } from '../../data/config.js'

/**
 * LeadForm - the ONE form component used everywhere.
 *
 *   Site visit (inline CTA):  <LeadForm formType="siteVisit" fields={VISIT_FIELDS} tone="dark" />
 *   Brochure / price sheet:   <LeadForm formType="brochure" fields={SHORT_FIELDS} onSuccess={download} success={<Thanks/>} />
 *   Plot enquiry:             <LeadForm formType="plotEnquiry" fields={[...SHORT_FIELDS, 'plot']} initial={{ plot: 'Plot 7' }} />
 *
 * Validation, loading state, honeypot, the thank-you and GA4/Meta "Lead" events are built in
 * (events fire from lib/submitLead.js).
 */
export const SHORT_FIELDS = ['name', 'phone', 'email', 'budget']
// the site visit: only what we need to call - name, phone and city
export const VISIT_FIELDS = ['name', 'phone', 'city']

const EMPTY = { name: '', phone: '', email: '', city: '', budget: '', plot: '', date: '', visitors: '2', interest: '', callback: true, company: '' }

export function LeadForm({
  formType,
  fields = SHORT_FIELDS,
  submitLabel = 'Submit',
  tone = 'light',
  initial = {},
  layout = 'stack', // 'stack' | 'grid' (two columns from sm) | 'pair' (name, then phone + city side by side)
  submitVariant = 'gold', // the submit button's style ('olive' for the site-visit card)
  submitIcon, // an icon before the submit label
  onSuccess,
  success, // node rendered instead of the form after success; default = inline thank-you
}) {
  const toast = useToast()
  const [values, setValues] = useState({ ...EMPTY, ...initial })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | done
  const [minDate, setMinDate] = useState(undefined) // set after mount → no hydration mismatch
  const dark = tone === 'dark'
  const has = (f) => fields.includes(f)

  useEffect(() => setMinDate(todayISO()), [])

  // already requested a visit from this browser: show the thank-you, not the form again
  useEffect(() => {
    if (formType !== 'siteVisit') return
    const visit = getVisitRequest()
    if (!visit) return
    setValues((s) => ({ ...s, name: visit.name }))
    setStatus('done')
  }, [formType])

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
      // a site visit is requested once per browser: from now on the thank-you shows instead of the form
      if (formType === 'siteVisit') saveVisitRequest(values.name)
      setStatus('done')
      onSuccess?.(values)
    } catch (err) {
      console.error(err)
      setStatus('idle')
      // err.userTitle / userMessage: a friendlier reason from submitLead (too many enquiries in an hour -
      // we do have their details, so the calm tone, not the red error)
      toast({
        tone: err.userTitle ? 'success' : 'error',
        title: err.userTitle || 'Could not send your details',
        message: err.userMessage || 'Please try again, or call us directly.',
      })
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
      </div>
    )
  }

  const grid = layout === 'grid'
  // 'pair' (the site visit): the name on its own row, then phone and city side by side - on every screen
  const pair = layout === 'pair'
  const full = grid ? 'sm:col-span-2' : ''

  return (
    <form onSubmit={handleSubmit} noValidate className="lf relative">
      <Honeypot value={values.company} onChange={set('company')} />
      <div className={`grid gap-4 ${grid ? 'sm:grid-cols-2' : ''} ${pair ? 'grid-cols-2 gap-x-3' : ''}`}>
        <FormField
          tone={tone}
          label="Name"
          name="name"
          autoComplete="name"
          value={values.name}
          onChange={set('name')}
          error={errors.name}
          required
          className={pair ? 'col-span-2' : ''}
        />
        <FormField
          tone={tone}
          label="Phone number"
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
        {has('city') && (
          <FormField
            tone={tone}
            label="City"
            name="city"
            autoComplete="address-level2"
            placeholder="e.g. Bengaluru"
            value={values.city}
            onChange={set('city')}
            error={errors.city}
            required
            className={pair ? '' : full}
          />
        )}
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
          // how many are coming: one tap on equal segments (easier on a phone than a dropdown)
          <fieldset className={`lf-people ${full}`} data-tone={tone}>
            <legend className={`mb-1.5 block text-sm font-semibold ${dark ? 'text-sand/85' : 'text-charcoal'}`}>Number of people</legend>
            <div className="lf-seg">
              {formOptions.visitors.map((n) => (
                <label key={n} className="lf-seg-opt">
                  <input
                    type="radio"
                    name="visitors"
                    value={n}
                    checked={values.visitors === n}
                    onChange={set('visitors')}
                    className="sr-only"
                    aria-label={`${n} ${n === '1' ? 'person' : 'people'}`}
                  />
                  <span>{n}</span>
                </label>
              ))}
            </div>
          </fieldset>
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
          <input type="checkbox" checked={values.callback} onChange={set('callback')} className="size-4 shrink-0 accent-[#a8c45c]" />
          I’d like a callback
        </label>
      )}

      <Button
        type="submit"
        size="lg"
        variant={submitVariant}
        className="lf-submit mt-6 w-full"
        iconLeft={status === 'submitting' ? undefined : submitIcon}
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

      <p className={`lf-consent mt-4 text-xs ${dark ? 'text-sand/65' : 'text-stone'}`}>
        {consentText}{' '}
        <Link href="/privacy-policy" className="underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  )
}
