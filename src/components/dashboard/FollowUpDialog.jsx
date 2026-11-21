import { useEffect, useState } from 'react'
import { Modal } from '../ui/Modal.jsx'
import { FormField } from '../ui/FormField.jsx'
import { businessDate } from '../../lib/leadQueries.js'

/**
 * Asked when a lead is moved to "Follow-up": "Follow up on (optional)" with a date picker.
 * Save → onSave(date or null) · No date → onSave(null). lead = the lead being changed, or null (closed).
 */
export function FollowUpDialog({ lead, onSave, onClose }) {
  const [date, setDate] = useState('')

  useEffect(() => {
    if (lead) setDate(lead.follow_up_on || '')
  }, [lead])

  return (
    <Modal open={!!lead} onClose={onClose} title="Move to Follow-up" description={lead ? `When should the team call ${lead.name} back?` : undefined} size="sm">
      <FormField label="Follow up on" optional type="date" min={businessDate()} value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="dash-dialog-actions">
        <button type="button" className="dash-button dash-button-secondary" onClick={() => onSave(null)}>
          No date
        </button>
        <button type="button" className="dash-button dash-button-primary" onClick={() => onSave(date || null)}>
          Save
        </button>
      </div>
    </Modal>
  )
}
