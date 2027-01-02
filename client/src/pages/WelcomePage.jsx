import { ArrowRight, BriefcaseBusiness, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function WelcomePage() {
  const { user, welcomeFirstLogin, clearWelcome } = useAuth()
  const navigate = useNavigate()

  function goToDashboard() {
    clearWelcome()
    navigate('/dashboard', { replace: true })
  }

  return <div className="welcome-page">
    <section className="welcome-card" aria-labelledby="welcome-title">
      <span className="welcome-mark"><BriefcaseBusiness size={25} /></span>
      <span className="welcome-eyebrow"><Sparkles size={14} /> JobTrack workspace</span>
      <h1 id="welcome-title">{welcomeFirstLogin ? `Hello ${user?.name}, welcome` : `Welcome back, ${user?.name}`}</h1>
      <p>Your job search is ready when you are. Keep applications, next steps, and your resume together in one place.</p>
      <button className="btn btn-primary welcome-continue" type="button" onClick={goToDashboard}>Go to Dashboard <ArrowRight size={16} /></button>
    </section>
  </div>
}
