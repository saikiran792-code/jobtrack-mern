import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, LockKeyhole } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { getErrorMessage } from '../services/api'
import { PasswordField } from '../components/PasswordField'

export function AuthPage({ register = false }) {
  const { login, register: createAccount } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [fields, setFields] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  function update(name, value) {
    setFields((current) => ({ ...current, [name]: value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    setPending(true)
    setError('')
    try {
      if (register && fields.password.length < 10) {
        setError('Use at least 10 characters for your password.')
        return
      }
      const credentials = { email: fields.email.trim(), password: fields.password }
      if (register) {
        await createAccount({ ...credentials, name: fields.name.trim() })
      } else {
        await login(credentials)
      }
      navigate('/welcome', { replace: true, state: { from: location.state?.from?.pathname } })
    } catch (requestError) {
      setError(getErrorMessage(
        requestError,
        register ? 'We could not create your account. Please try again.' : 'We could not sign you in. Please check your email and password.'
      ))
    } finally {
      setPending(false)
    }
  }

  const formSection = register ? 'section-register' : 'section-login'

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
        <h2>{register ? 'Create your account' : 'Welcome back'}</h2>
        <p>{register ? 'Set up your workspace and start keeping track.' : 'Sign in to pick up where you left off.'}</p>
        {error && <div className="notice" role="alert" style={{ marginBottom: 18 }}>{error}</div>}
        <form className="form-stack" onSubmit={submit} autoComplete="on">
          {register && <div className="field"><label htmlFor="register-name">Name</label><input id="register-name" name="name" autoComplete="name" value={fields.name} onChange={(event) => update('name', event.target.value)} maxLength={80} required placeholder="Your name" /></div>}
          <div className="field">
            <label htmlFor={`${register ? 'register' : 'login'}-email`}>Email address</label>
            <input
              id={`${register ? 'register' : 'login'}-email`}
              name="email"
              type="email"
              autoComplete={`${formSection} ${register ? 'email' : 'username'}`}
              value={fields.email}
              onChange={(event) => update('email', event.target.value)}
              maxLength={254}
              required
              placeholder="you@example.com"
            />
          </div>
          <PasswordField
            id={`${register ? 'register' : 'login'}-password`}
            name="password"
            label="Password"
            autoComplete={`${formSection} ${register ? 'new-password' : 'current-password'}`}
            value={fields.password}
            onChange={(event) => update('password', event.target.value)}
            minLength={register ? 10 : 1}
            placeholder={register ? 'At least 10 characters' : 'Enter your password'}
          />
          <button className="btn btn-primary btn-block" type="submit" disabled={pending}>
            {pending ? <><span className="spinner" /> {register ? 'Creating account…' : 'Signing in…'}</> : <>{register ? 'Create account' : 'Sign in'} <ArrowRight size={15} /></>}
          </button>
        </form>
        <div className="auth-switch">{register ? 'Already have an account?' : 'New to JobTrack?'}<Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></div>
        <div className="auth-note" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 30 }}><LockKeyhole size={13} /> Your account is private and secure.</div>
      </section>
    </main>
  </div>
}
