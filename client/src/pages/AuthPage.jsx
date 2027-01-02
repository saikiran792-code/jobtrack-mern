import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, LockKeyhole } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { authService } from '../services/authService'
import { getErrorMessage } from '../services/api'
import { PasswordField } from '../components/PasswordField'

export function AuthPage({ register = false }) {
  const { login, register: createAccount, verifyEmail } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [fields, setFields] = useState({ name: '', email: '', password: '', code: '' })
  const [verificationPending, setVerificationPending] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  function update(name, value) {
    setFields((current) => ({ ...current, [name]: value }))
    setError('')
    setNotice('')
  }

  async function submit(event) {
    event.preventDefault()
    setPending(true)
    setError('')
    setNotice('')
    try {
      if (register && verificationPending) {
        await verifyEmail({ email: fields.email.trim(), code: fields.code.trim() })
      } else if (register) {
        if (fields.password.length < 10) {
          setError('Use at least 10 characters for your password.')
          return
        }
        const response = await createAccount({
          name: fields.name.trim(),
          email: fields.email.trim(),
          password: fields.password
        })
        setVerificationPending(true)
        setNotice(response.message)
      } else {
        await login({ email: fields.email.trim(), password: fields.password })
      }

      if (!register || verificationPending) {
        navigate(location.state?.from?.pathname || '/dashboard', { replace: true })
      }
    } catch (requestError) {
      if (register && !verificationPending && requestError.response?.data?.verificationPending) {
        setVerificationPending(true)
        setError(requestError.response.data.message)
      } else {
        setError(getErrorMessage(requestError, register ? 'We could not verify your email. Please try again.' : 'We could not sign you in. Please try again.'))
      }
    } finally {
      setPending(false)
    }
  }

  async function resendCode() {
    setPending(true)
    setError('')
    setNotice('')
    try {
      const response = await authService.resendVerification({ email: fields.email.trim() })
      setNotice(response.message)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'We could not send a new code. Please try again.'))
    } finally {
      setPending(false)
    }
  }

  return <div className="auth-page">
    <aside className="auth-aside">
      <Link to="/login" className="brand"><span className="brand-mark"><BriefcaseBusiness size={17} /></span>JobTrack</Link>
      <div className="auth-aside-copy">
        <span className="eyebrow">A calmer way to find your next role</span>
        <h1>Keep your search moving.</h1>
        <p>Every application, conversation, and next step in one clear place.</p>
      </div>
      <span className="auth-note">A little more organized. A lot more focused.</span>
    </aside>
    <main className="auth-main">
      <section className="auth-card">
        <h2>{verificationPending ? 'Verify your email' : register ? 'Create your account' : 'Welcome back'}</h2>
        <p>{verificationPending
          ? `Enter the six-digit code we sent to ${fields.email}. It expires in 10 minutes.`
          : register ? 'Set up your workspace and start keeping track.' : 'Sign in to pick up where you left off.'}</p>
        {error && <div className="notice" role="alert" style={{ marginBottom: 18 }}>{error}</div>}
        {notice && <div className="notice success" role="status" style={{ marginBottom: 18 }}>{notice}</div>}
        <form className="form-stack" onSubmit={submit} autoComplete="off">
          {verificationPending ? <div className="field">
            <label htmlFor="verification-code">Verification code</label>
            <input id="verification-code" name="verification-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={fields.code} onChange={(event) => update('code', event.target.value.replace(/\D/g, '').slice(0, 6))} required placeholder="Enter 6-digit code" />
          </div> : <>
            {register && <div className="field"><label htmlFor="register-name">Name</label><input id="register-name" name="register-name" autoComplete="name" value={fields.name} onChange={(event) => update('name', event.target.value)} maxLength={80} required placeholder="Your name" /></div>}
            <div className="field"><label htmlFor={register ? 'register-email' : 'login-email'}>Email address</label><input id={register ? 'register-email' : 'login-email'} name={register ? 'registerEmail' : 'loginEmail'} type="email" autoComplete={register ? 'section-register email' : 'section-login username'} value={fields.email} onChange={(event) => update('email', event.target.value)} maxLength={254} required placeholder="you@example.com" /></div>
            <PasswordField id={register ? 'register-password' : 'login-password'} name={register ? 'registerPassword' : 'loginPassword'} label="Password" autoComplete={register ? 'new-password' : 'current-password'} value={fields.password} onChange={(event) => update('password', event.target.value)} minLength={register ? 10 : 1} placeholder={register ? 'At least 10 characters' : 'Enter your password'} />
          </>}
          <button className="btn btn-primary btn-block" type="submit" disabled={pending}>
            {pending ? <><span className="spinner" /> {verificationPending ? 'Verifying…' : register ? 'Creating account…' : 'Signing in…'}</> : <>{verificationPending ? 'Verify email' : register ? 'Create account' : 'Sign in'} <ArrowRight size={15} /></>}
          </button>
        </form>
        {verificationPending && <button className="btn btn-secondary btn-block" type="button" onClick={resendCode} disabled={pending} style={{ marginTop: 10 }}>Resend verification code</button>}
        {!register && <div className="auth-switch"><Link to="/forgot-password">Forgot password?</Link></div>}
        <div className="auth-switch">{register ? 'Already have an account?' : 'New to JobTrack?'}<Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></div>
        <div className="auth-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 30 }}><LockKeyhole size={13} /> Your account is private and secure.</div>
      </section>
    </main>
  </div>
}
