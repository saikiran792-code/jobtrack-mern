import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, CalendarClock, CircleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { jobService } from '../services/jobService'

const STALE_AFTER_MS = 7 * 24 * 60 * 60 * 1000
const ACTIVE_STATUSES = new Set(['saved', 'applied', 'interview'])

export function NotificationBell() {
  const [jobs, setJobs] = useState([])
  const [now, setNow] = useState(() => Date.now())
  const [open, setOpen] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)
  const rootRef = useRef(null)

  useEffect(() => {
    let active = true
    async function loadJobs() {
      try {
        const data = await jobService.all()
        if (active) { setJobs(data); setLoadFailed(false) }
      } catch {
        if (active) setLoadFailed(true)
      }
    }
    loadJobs()
    window.addEventListener('jobtrack:jobs-changed', loadJobs)
    const clock = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => {
      active = false
      window.removeEventListener('jobtrack:jobs-changed', loadJobs)
      window.clearInterval(clock)
    }
  }, [])

  useEffect(() => {
    if (!open) return undefined
    function closeOutside(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const recommendations = useMemo(() => {
    const cutoff = now - STALE_AFTER_MS
    return jobs.flatMap((job) => {
      if (!ACTIVE_STATUSES.has(job.status)) return []
      const followUp = job.followUpAt ? new Date(job.followUpAt).getTime() : NaN
      if (Number.isFinite(followUp) && followUp <= now) {
        return [{ job, kind: 'follow-up', message: `Follow up with ${job.company}`, date: followUp }]
      }
      const updated = new Date(job.updatedAt || job.createdAt).getTime()
      if (Number.isFinite(updated) && updated <= cutoff) {
        return [{ job, kind: 'stale', message: `Review your ${job.position} application at ${job.company}`, date: updated }]
      }
      return []
    }).sort((a, b) => (a.kind === b.kind ? a.date - b.date : a.kind === 'follow-up' ? -1 : 1))
  }, [jobs, now])

  return <div className="notification-wrap" ref={rootRef}>
    <button className="notification-trigger" type="button" aria-label={`Notifications${recommendations.length ? `, ${recommendations.length} recommendations` : ''}`} aria-expanded={open} aria-controls="notification-panel" onClick={() => setOpen((value) => !value)}>
      <Bell size={18} />
      {recommendations.length > 0 && <span className="notification-count">{recommendations.length > 9 ? '9+' : recommendations.length}</span>}
    </button>
    {open && <section className="notification-panel" id="notification-panel" aria-label="Recommended actions">
      <header className="notification-header"><div><strong>Recommended actions</strong><span>Based on your applications</span></div><span className="notification-total">{recommendations.length}</span></header>
      {loadFailed ? <p className="notification-empty">Recommendations could not be loaded.</p> : recommendations.length ? <ul className="notification-list">
        {recommendations.map(({ job, kind, message }) => <li key={`${kind}-${job._id}`}>
          {kind === 'follow-up' ? <CalendarClock size={16} /> : <CircleAlert size={16} />}
          <Link to={`/applications/${job._id}`} onClick={() => setOpen(false)}><strong>{message}</strong><span>{kind === 'follow-up' ? 'Follow-up date has arrived' : 'No update for 7 days'}</span></Link>
        </li>)}
      </ul> : <p className="notification-empty">You’re all caught up. We’ll surface follow-ups and applications that need attention here.</p>}
    </section>}
  </div>
}
