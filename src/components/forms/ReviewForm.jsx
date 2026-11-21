import { useState } from 'react'
import { Check } from 'lucide-react'
import { StarIcon } from '../ui/Stars.jsx'
import { FormField } from '../ui/FormField.jsx'
import { Button } from '../ui/Button.jsx'

const MIN = 20
const MAX = 600
const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

/**
 * "Write a review" - name, where from (optional), a 1-5 star rating and the review.
 * NOTHING IS SENT OR STORED: submitting only validates the fields and shows a thank-you. (When
 * reviews should be collected, send `values` to the CRM / an API in `submit`.)
 *   <ReviewForm onDone={close} />
 */
export function ReviewForm({ onDone }) {
  const [values, setValues] = useState({ name: '', place: '', rating: 0, text: '' })
  const [errors, setErrors] = useState({})
  const [hover, setHover] = useState(0)
  const [done, setDone] = useState(false)

  const set = (k) => (e) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }))
  }
  const rate = (r) => {
    setValues((v) => ({ ...v, rating: r }))
    if (errors.rating) setErrors((x) => ({ ...x, rating: undefined }))
  }

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (values.name.trim().length < 2) err.name = 'Please tell us your name.'
    if (!values.rating) err.rating = 'Please choose a rating.'
    const n = values.text.trim().length
    if (n < MIN) err.text = `A few more words, please (at least ${MIN} characters).`
    setErrors(err)
    if (Object.keys(err).length) {
      e.currentTarget.querySelector('[aria-invalid="true"], [data-invalid]')?.focus()
      return
    }
    setDone(true) // no network, no storage - just the thank-you
  }

  if (done) {
    return (
      <div className="animate-pop-in py-4 text-center" role="status">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-olive text-white">
          <Check className="size-7" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <p className="mt-5 font-display text-2xl font-semibold text-forest">Thank you, {values.name.trim().split(' ')[0]}.</p>
        <p className="mx-auto mt-2 max-w-xs text-[0.95rem] leading-relaxed text-stone">
          We appreciate you taking the time to tell us about your visit.
        </p>
        <Button variant="olive" size="sm" arrow={false} className="mt-6" onClick={onDone}>
          Close
        </Button>
      </div>
    )
  }

  const shown = hover || values.rating
  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Your name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <FormField label="Where you’re from" optional placeholder="e.g. Bengaluru" value={values.place} onChange={set('place')} />
      </div>

      {/* rating: five radio buttons drawn as stars */}
      <fieldset aria-describedby={errors.rating ? 'rc-rating-err' : undefined}>
        <legend className="mb-1.5 block text-sm font-semibold text-charcoal">Your rating</legend>
        <div className="flex items-center gap-3">
          <div className="rc-stars-input flex" onMouseLeave={() => setHover(0)} data-invalid={errors.rating ? '' : undefined} tabIndex={-1}>
            {[1, 2, 3, 4, 5].map((r) => (
              <label key={r} className="rc-star-pick" onMouseEnter={() => setHover(r)}>
                <input type="radio" name="rating" value={r} checked={values.rating === r} onChange={() => rate(r)} className="sr-only" />
                <span className="sr-only">
                  {r} star{r > 1 ? 's' : ''} - {WORDS[r]}
                </span>
                <StarIcon on={r <= shown} className="size-7" />
              </label>
            ))}
          </div>
          <span className="text-sm text-stone" aria-hidden="true">
            {WORDS[shown]}
          </span>
        </div>
        {errors.rating && (
          <p id="rc-rating-err" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
            {errors.rating}
          </p>
        )}
      </fieldset>

      <FormField
        as="textarea"
        label="Your review"
        rows={4}
        maxLength={MAX}
        placeholder="What stood out on your visit?"
        value={values.text}
        onChange={set('text')}
        error={errors.text}
        hint={`${values.text.trim().length} / ${MAX}`}
        className="[&_textarea]:h-auto [&_textarea]:py-3 [&_textarea]:leading-relaxed"
      />

      <Button type="submit" variant="olive" arrow={false} className="w-full justify-center">
        Submit review
      </Button>
    </form>
  )
}
