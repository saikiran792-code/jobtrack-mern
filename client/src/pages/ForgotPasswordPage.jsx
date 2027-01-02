import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, LockKeyhole } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import { getErrorMessage } from '../services/api'
import { PasswordField } from '../components/PasswordField'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [codeSent, setCodeSent] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()

  async function requestCode(event) {
    event.preventDefault()
    setPending(true); setError(''); setNotice('')
    try {
      const response = await authService.forgotPassword({ email: email.trim() })
      setCodeSent(true)
      setNotice(response.message)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'We could not request a reset code. Please try again.'))
    } finally { setPending(false) }
  }

  async function reset(event) {
    event.preventDefault()
    setError(''); setNotice('')
    if (newPassword !== confirmPassword) { setError('The new password and confirmation do not match.'); return }
    if (newPassword.length < 10) { setError('Use at least 10 characters for your new password.'); return }
    setPending(true)
    try {
      const response = await authService.resetPassword({ email: email.trim(), code: code.trim(), newPassword })
      setNotice(response.message)
      window.setTimeout(() => navigate('/login', { replace: true }), 900)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your password could not be reset. Please try again.'))
    } finally { setPending(false) }
  }

  return <div className="auth-page">
    <aside className="auth-aside">
      <Link to="/login" className="brand"><span className="brand-mark"><BriefcaseBusiness size={17} /></span>JobTrack</Link>
      <div className="auth-aside-copy"><span className="eyebrow">Account security</span><h1>Get back to your search.</h1><p>Use a short email code to safely choose a new password.</p></div>
      <span className="auth-note">A little more organized. A lot more focused.</span>
    </aside>
    <main className="auth-main"><section className="auth-card">
      <h2>{codeSent ? 'Reset your password' : 'Forgot password?'}</h2>
      <p>{codeSent ? `Enter the six-digit code sent to ${email}. It expires in 15 minutes.` : 'Enter your account email and we will send a reset code if an account matches.'}</p>
      {error && <div className="notice" role="alert" style={{ marginBottom: 18 }}>{error}</div>}
      {notice && <div className="notice success" role="status" style={{ marginBottom: 18 }}>{notice}</div>}
      {!codeSent ? <form className="form-stack" onSubmit={requestCode} autoComplete="off">
        <div className="field"><label htmlFor="reset-request-email">Email address</label><input id="reset-request-email" name="recoveryEmail" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required placeholder="you@example.com" /></div>
        <button className="btn btn-primary btn-block" disabled={pending}>{pending ? <><span className="spinner" /> Sending code…</> : <>Send reset code <ArrowRight size={15} /></>}</button>
      </form> : <form className="form-stack" onSubmit={reset} autoComplete="off">
        <div className="field"><label htmlFor="reset-code">Reset code</label><input id="reset-code" name="recoveryCode" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} required placeholder="Enter 6-digit code" /></div>
        <PasswordField id="reset-new-password" name="resetNewPassword" label="New password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={10} placeholder="At least 10 characters" />
        <PasswordField id="reset-confirm-password" name="resetConfirmPassword" label="Confirm new password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={10} />
        <button className="btn btn-primary btn-block" disabled={pending}>{pending ? <><span className="spinner" /> Resetting…</> : <>Save new password <ArrowRight size={15} /></>}</button>
      </form>}
      <div className="auth-switch"><Link to="/login">Back to sign in</Link></div>
      <div className="auth-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 30 }}><LockKeyhole size={13} /> Your account is private and secure.</div>
    </section></main>
  </div>
}
