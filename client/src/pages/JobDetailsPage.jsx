import { useEffect, useState } from 'react'
import { ArrowLeft, BriefcaseBusiness, CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { CompanyMark, ErrorState, PageHeading, StatusBadge } from '../components/Ui'
import { getErrorMessage } from '../services/api'
import { jobService } from '../services/jobService'
import { displayText, formatDate, salaryLabel } from '../utils/jobs'

export function JobDetailsPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [job, setJob] = useState(null)
  const [error, setError] = useState('')
  const [notice] = useState(location.state?.notice || '')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let active = true
    jobService.get(id).then(({ data }) => { if (active) setJob(data) })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError, 'This application could not be loaded.')) })
    return () => { active = false }
  }, [id])

  async function remove() {
    if (!window.confirm(`Delete the ${job.position} role at ${job.company}? This cannot be undone.`)) return
    setPending(true)
    try { await jobService.remove(id); navigate('/applications', { replace: true, state: { notice: `${job.company} application deleted.` } }) }
    catch (requestError) { setError(getErrorMessage(requestError, 'The application could not be deleted.')) }
    finally { setPending(false) }
  }

  return <div className="page-wrap">
    <PageHeading title="Application details" description="Review the role and keep your next steps close.">
      <Link className="btn btn-secondary" to="/applications"><ArrowLeft size={15} /> Applications</Link>
    </PageHeading>
    {notice && <div className="notice success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}
    {error ? <ErrorState message={error} /> : !job ? <div className="skeleton" /> : <div className="detail-grid">
      <section className="panel"><header className="panel-header"><div className="detail-title"><CompanyMark company={job.company} /><div><h2>{job.position}</h2><p>{job.company}</p></div></div><StatusBadge status={job.status} /></header>
        <div className="panel-body"><div className="detail-list">
          <Detail label="Location" value={job.location || 'Not provided'} />
          <Detail label="Employment type" value={displayText(job.employmentType)} />
          <Detail label="Date applied" value={formatDate(job.appliedAt)} />
          <Detail label="Follow-up date" value={formatDate(job.followUpAt)} />
          <Detail label="Salary" value={salaryLabel(job)} />
          <Detail label="Source" value={job.source || 'Not provided'} />
          <div className="detail-item"><span>Job URL</span>{job.url ? <a href={job.url} target="_blank" rel="noreferrer">Open listing <ExternalLink size={12} /></a> : <strong>Not provided</strong>}</div>
          <Detail label="Added to JobTrack" value={formatDate(job.createdAt)} />
        </div>
        {job.notes && <><div className="form-divider" /><div className="detail-item"><span>Notes</span><p className="detail-notes">{job.notes}</p></div></>}
        </div>
      </section>
      <aside className="detail-side"><section className="panel"><header className="panel-header"><h2>Next steps</h2></header><div className="panel-body"><p style={{ color: 'var(--muted)', fontSize: 12, lineHeight: 1.6, margin: 0 }}><CalendarDays size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />{job.followUpAt ? `Follow up by ${formatDate(job.followUpAt)}.` : 'Set a follow-up date to keep this opportunity moving.'}</p><Link className="btn btn-primary" to={`/applications/${id}/edit`}><Pencil size={14} /> Edit application</Link><button className="btn btn-danger" onClick={remove} disabled={pending}>{pending ? <><span className="spinner" /> Deleting…</> : <><Trash2 size={14} /> Delete application</>}</button></div></section>
        <section className="panel"><header className="panel-header"><h2>Quick facts</h2></header><div className="panel-body" style={{ display: 'grid', gap: 12 }}><div className="detail-item"><span>Current status</span><StatusBadge status={job.status} /></div><div className="detail-item"><span>Role type</span><strong><BriefcaseBusiness size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />{displayText(job.employmentType)}</strong></div><div className="detail-item"><span>Location</span><strong><MapPin size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />{job.location || 'Not provided'}</strong></div></div></section>
      </aside>
    </div>}
  </div>
}

function Detail({ label, value }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>
}
