'use client'

import { LeadForm } from '../forms/LeadForm.jsx'
import { blog } from '../../data/config.js'

/**
 * The enquiry card beside a post (sticky on laptops, after the article on phones). It is the site's
 * consultation form, so the lead lands in the Leads dashboard as "Consultation" with the post's address
 * as "Sent from". Text: config.js → blog.enquiry.
 * preview: in the editor's preview the form looks the same but is switched off (no test leads).
 */
export function BlogEnquiryCard({ preview = false }) {
  return (
    <aside className="blog-enquiry" aria-labelledby="blog-enquiry-title">
      <p id="blog-enquiry-title" className="blog-enquiry-title">
        {blog.enquiry.title}
      </p>
      <p className="blog-enquiry-text">{blog.enquiry.text}</p>
      <fieldset disabled={preview} className="contents">
        <LeadForm formType="consultation" fields={['name', 'phone', 'email']} submitLabel={blog.enquiry.submitLabel} submitVariant="olive" />
      </fieldset>
    </aside>
  )
}
