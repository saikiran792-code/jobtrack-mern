import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { PageHeading } from '../components/Ui'
import { authService } from '../services/authService'
import { getErrorMessage } from '../services/api'

export function ChangePasswordPage() {
  const [fields, setFields] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pending, setPending] = useState(false)

  function update(event) {
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setNotice('')
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (fields.newPassword !== fields.confirmPassword) {
      setError('The new password and confirmation do not match.')
      return
    }
    if (fields.newPassword.length < 10) {
      setError('Use at least 10 characters for your new password.')
      return
    }

    setPending(true)
    try {
      const response = await authService.changePassword({
        currentPassword: fields.currentPassword,
        newPassword: fields.newPassword
      })
      setNotice(response.message)
      setFields({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your password could not be changed. Please try again.'))
    } finally {
      setPending(false)
    }
  }

  return <div className="page-wrap">
    <PageHeading title="Change password" description="Update the password you use to sign in." />
    <section className="panel form-panel">
      <div className="panel-body">
        {error && <div className="notice" role="alert" style={{ marginBottom: 18 }}>{error}</div>}
        {notice && <div className="notice success" role="status" style={{ marginBottom: 18 }}>{notice}</div>}
        <form className="form-stack" onSubmit={submit}>
          <div className="field"><label htmlFor="current-password">Current password</label><input id="current-password" name="currentPassword" type="password" autoComplete="current-password" value={fields.currentPassword} onChange={update} maxLength={128} required /></div>
          <div className="field"><label htmlFor="new-password">New password</label><input id="new-password" name="newPassword" type="password" autoComplete="new-password" value={fields.newPassword} onChange={update} minLength={10} maxLength={128} required /><span className="field-hint">Use at least 10 characters.</span></div>
          <div className="field"><label htmlFor="confirm-password">Confirm new password</label><input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" value={fields.confirmPassword} onChange={update} minLength={10} maxLength={128} required /></div>
          <button className="btn btn-primary" type="submit" disabled={pending}><KeyRound size={15} /> {pending ? 'Changing password…' : 'Change password'}</button>
        </form>
      </div>
    </section>
  </div>
}
