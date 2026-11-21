import { useState } from 'react'
import { Modal } from '../ui/Modal.jsx'
import { FormField } from '../ui/FormField.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { createSupabaseBrowser } from '../../lib/supabaseBrowser.js'

/** "Change password" from the user menu: new + confirm (8+ characters), saved for the signed-in person. */
const MESSAGES = {
  same_password: 'That’s your current password. Choose a new one.',
  weak_password: 'Please choose a stronger password.',
}

export function ChangePasswordDialog({ open, onClose }) {
  const toast = useToast()
  const [values, setValues] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const close = () => {
    setValues({ password: '', confirm: '' })
    setErrors({})
    onClose()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = {}
    if (values.password.length < 8) errs.password = 'Use at least 8 characters.'
    if (values.password !== values.confirm) errs.confirm = 'The passwords don’t match.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setSaving(true)
    const { error } = await createSupabaseBrowser().auth.updateUser({ password: values.password })
    setSaving(false)
    if (error) {
      setErrors({ password: MESSAGES[error.code] || 'Could not change the password. Please try again.' })
      return
    }
    toast({ title: 'Password changed', message: 'Use your new password next time you log in.' })
    close()
  }

  return (
    <Modal open={open} onClose={close} title="Change password" size="sm">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <FormField
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          value={values.password}
          onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
          error={errors.password}
        />
        <FormField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={(e) => setValues((v) => ({ ...v, confirm: e.target.value }))}
          error={errors.confirm}
        />
        <div className="dash-dialog-actions">
          <button type="button" className="dash-button dash-button-secondary" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="dash-button dash-button-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save password'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
