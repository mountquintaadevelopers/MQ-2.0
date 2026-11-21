import { Modal } from '../ui/Modal.jsx'

/** Admins only: confirm before archiving. lead = the lead, or null (closed). */
export function ArchiveDialog({ lead, onConfirm, onClose }) {
  return (
    <Modal
      open={!!lead}
      onClose={onClose}
      title="Archive this lead?"
      description={lead ? `${lead.name} will be hidden from the list. You can restore it later from ‘Archived’.` : undefined}
      size="sm"
    >
      <div className="dash-dialog-actions">
        <button type="button" className="dash-button dash-button-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="dash-button dash-button-primary" onClick={onConfirm}>
          Archive
        </button>
      </div>
    </Modal>
  )
}
