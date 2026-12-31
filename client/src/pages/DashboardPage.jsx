import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, CalendarDays, CircleDot, Plus, Send, Sparkles, Trophy, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CompanyMark, EmptyState, ErrorState, LoadingPanel, PageHeading, StatusBadge } from '../components/Ui'
import { jobService } from '../services/jobService'
import { getErrorMessage } from '../services/api'
import { formatDate } from '../utils/jobs'

const colors = { saved: '#a7b4aa', applied: '#77a4c7', interview: '#d5b65e', offer: '#6da57c', rejected: '#d17b74', withdrawn: '#9b86b1' }

export function DashboardPage() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    setReloadKey((value) => value + 1)
  }, [])
  useEffect(() => {
    let active = true
    jobService.all().then((data) => { if (active) setJobs(data) })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadKey])

  const counts = useMemo(() => Object.fromEntries(['saved', 'applied', 'interview', 'offer', 'rejected', 'withdrawn'].map((status) => [status, jobs.filter((job) => job.status === status).length])), [jobs])
  const chart = useMemo(() => {
    let cursor = 0
    const stops = Object.entries(counts).map(([status, count]) => {
      const start = cursor
      cursor += jobs.length ? count / jobs.length * 100 : 0
      return `${colors[status]} ${start}% ${cursor}%`
    })
    return jobs.length ? `conic-gradient(${stops.join(', ')})` : '#edf1ed'
  }, [counts, jobs.length])
  const recent = useMemo(() => [...jobs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5), [jobs])

  return <div className="page-wrap">
    <PageHeading title="Dashboard" description="A clear view of your job search, all in one place.">
      <Link className="btn btn-primary" to="/applications/new"><Plus size={16} /> Add application</Link>
    </PageHeading>
    {error ? <ErrorState message={error} onRetry={refresh} /> : loading ? <><div className="stats-grid">{Array.from({ length: 6 }, (_, index) => <LoadingPanel key={index} />)}</div><div className="dashboard-grid"><LoadingPanel /><LoadingPanel /></div></> : <>
      <div className="stats-grid">
        <StatCard label="Total applications" value={jobs.length} icon={BriefcaseBusiness} hint="All tracked opportunities" />
        <StatCard label="Saved" value={counts.saved} icon={CircleDot} hint="Worth exploring" />
        <StatCard label="Applied" value={counts.applied} icon={Send} hint="Applications sent" />
        <StatCard label="Interviews" value={counts.interview} icon={CalendarDays} hint="Conversations underway" />
        <StatCard label="Offers" value={counts.offer} icon={Trophy} hint="Offers received" />
        <StatCard label="Rejected" value={counts.rejected} icon={XCircle} hint="Closed applications" />
      </div>
      {!jobs.length ? <div className="panel" style={{ marginTop: 18 }}><EmptyState title="Your next opportunity starts here" description="Save a role you’re interested in, then keep every application and follow-up organized as you go." action="Add your first application" /></div> : <div className="dashboard-grid">
        <section className="panel">
          <header className="panel-header"><div><h2>Application overview</h2><p>Where things stand across your job search</p></div><Sparkles size={17} color="#66856b" /></header>
          <div className="panel-body"><div className="chart-area">
            <div className="donut" style={{ background: chart }} aria-label={`Status distribution for ${jobs.length} applications`}><div className="donut-center"><strong>{jobs.length}</strong><span>applications</span></div></div>
            <div className="chart-legend">{Object.entries(counts).map(([status, count]) => <div className="legend-row" key={status}><span className="legend-name"><i className="legend-dot" style={{ background: colors[status] }} />{status[0].toUpperCase() + status.slice(1)}</span><strong>{count}</strong></div>)}</div>
          </div></div>
        </section>
        <section className="panel">
          <header className="panel-header"><div><h2>Recently added</h2><p>Your latest tracked roles</p></div><Link to="/applications" className="btn btn-quiet">View all <ArrowRight size={14} /></Link></header>
          <div className="recent-list">{recent.map((job) => <Link className="recent-row" to={`/applications/${job._id}`} key={job._id}>
            <div className="company-line"><CompanyMark company={job.company} /><span className="company-copy"><strong>{job.company}</strong><span>{job.position}</span></span></div>
            <div style={{ textAlign: 'right' }}><StatusBadge status={job.status} /><div className="recent-date">{formatDate(job.createdAt)}</div></div>
          </Link>)}</div>
        </section>
      </div>}
    </>}
  </div>
}

function StatCard({ label, value, icon: Icon, hint }) {
  return <article className="stat-card"><div className="stat-top">{label}<span className="stat-icon"><Icon size={15} strokeWidth={1.8} /></span></div><div className="stat-value">{value}</div><div className="stat-foot">{hint}</div></article>
}
