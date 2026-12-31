import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarDays, Eye, MapPin, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { CompanyMark, EmptyState, ErrorState, PageHeading, StatusBadge } from '../components/Ui'
import { getErrorMessage } from '../services/api'
import { jobService } from '../services/jobService'
import { displayText, formatDate, statuses } from '../utils/jobs'

export function ApplicationsPage() {
  const location = useLocation()
  const [jobs, setJobs] = useState([])
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 20 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [reloadKey, setReloadKey] = useState(0)
  const searchTimer = useRef(null)

  useEffect(() => () => clearTimeout(searchTimer.current), [])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    setReloadKey((value) => value + 1)
  }, [])

  useEffect(() => {
    let active = true
    jobService.list({ page, limit: 20, search: search || undefined, status: status || undefined })
      .then((response) => {
        if (active) { setJobs(response.data); setPagination(response.pagination) }
      })
      .catch((requestError) => { if (active) setError(getErrorMessage(requestError, 'Applications could not be loaded.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page, search, status, reloadKey])

  function changeSearch(event) {
    const value = event.target.value
    setSearchInput(value)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      const nextSearch = value.trim()
      if (nextSearch !== search || page !== 1) {
        setLoading(true)
        setError('')
        setSearch(nextSearch)
        setPage(1)
      }
    }, 250)
  }

  function changeStatus(value) {
    setLoading(true)
    setError('')
    setStatus(value)
    setPage(1)
  }

  async function removeJob(job) {
    if (!window.confirm(`Delete the ${job.position} role at ${job.company}? This cannot be undone.`)) return
    setNotice('')
    try {
      await jobService.remove(job._id)
      setNotice(`${job.company} application deleted.`)
      if (jobs.length === 1 && page > 1) { setLoading(true); setPage((current) => current - 1) }
      else await refresh()
    } catch (requestError) { setError(getErrorMessage(requestError, 'The application could not be deleted.')) }
  }

  return <div className="page-wrap">
    <PageHeading title="My applications" description="Keep every opportunity and next step in view.">
      <Link className="btn btn-primary" to="/applications/new"><Plus size={16} /> Add application</Link>
    </PageHeading>
    {notice && <div className="notice success" role="status" style={{ marginBottom: 14 }}>{notice}</div>}
    <div className="toolbar">
      <div className="toolbar-left">
        <label className="search-box"><Search size={15} /><input aria-label="Search company or position" placeholder="Search company or position" value={searchInput} onChange={changeSearch} /></label>
        <select className="filter-select" aria-label="Filter by status" value={status} onChange={(event) => changeStatus(event.target.value)}>
          <option value="">All statuses</option>{statuses.map((value) => <option value={value} key={value}>{displayText(value)}</option>)}
        </select>
      </div>
      {!loading && <span className="results-count">{pagination.total} {pagination.total === 1 ? 'application' : 'applications'}</span>}
    </div>
    {error ? <ErrorState message={error} onRetry={refresh} /> : loading ? <div className="skeleton" /> : jobs.length === 0 ? <div className="panel empty-panel"><EmptyState title={search || status ? 'No matching applications' : 'No applications yet'} description={search || status ? 'Try a different search or status filter.' : 'Add a role to start building your job search history.'} action={search || status ? undefined : 'Add application'} /></div> : <>
      <section className="panel desktop-table">
        <div className="table-wrap"><table className="jobs-table"><thead><tr><th>Company / role</th><th>Status</th><th>Location</th><th>Employment</th><th>Applied</th><th aria-label="Actions" /></tr></thead>
          <tbody>{jobs.map((job) => <tr key={job._id}>
            <td><Link to={`/applications/${job._id}`} className="company-line"><CompanyMark company={job.company} /><span><span className="table-company">{job.company}</span><span className="table-sub">{job.position}</span></span></Link></td>
            <td><StatusBadge status={job.status} /></td><td>{job.location || '—'}</td><td>{displayText(job.employmentType)}</td><td>{formatDate(job.appliedAt || job.createdAt)}</td>
            <td><div className="table-actions"><Link className="icon-btn" to={`/applications/${job._id}`} title="View details" aria-label={`View ${job.position} at ${job.company}`}><Eye size={15} /></Link><Link className="icon-btn" to={`/applications/${job._id}/edit`} title="Edit" aria-label={`Edit ${job.position} at ${job.company}`}><Pencil size={14} /></Link><button className="icon-btn" title="Delete" aria-label={`Delete ${job.position} at ${job.company}`} onClick={() => removeJob(job)}><Trash2 size={14} /></button></div></td>
          </tr>)}</tbody>
        </table></div>
        <Pagination page={page} pages={pagination.pages} total={pagination.total} limit={pagination.limit} onChange={(value) => { setLoading(true); setError(''); setPage(value) }} />
      </section>
      <section className="mobile-job-list" aria-label="Applications">{jobs.map((job) => <article className="job-card" key={job._id}>
        <div className="job-card-top"><Link to={`/applications/${job._id}`} className="company-line"><CompanyMark company={job.company} /><span className="company-copy"><strong>{job.company}</strong><span>{job.position}</span></span></Link><StatusBadge status={job.status} /></div>
        <div className="job-card-meta">{job.location && <span><MapPin size={12} /> {job.location}</span>}<span>{displayText(job.employmentType)}</span><span><CalendarDays size={12} /> {formatDate(job.appliedAt || job.createdAt)}</span></div>
        <div className="job-card-actions"><Link className="icon-btn" to={`/applications/${job._id}`} aria-label="View details"><Eye size={15} /></Link><Link className="icon-btn" to={`/applications/${job._id}/edit`} aria-label="Edit application"><Pencil size={14} /></Link><button className="icon-btn" onClick={() => removeJob(job)} aria-label="Delete application"><Trash2 size={14} /></button></div>
      </article>)}</section>
      <div className="mobile-pagination"><Pagination page={page} pages={pagination.pages} total={pagination.total} limit={pagination.limit} onChange={(value) => { setLoading(true); setError(''); setPage(value) }} /></div>
    </>}
  </div>
}

function Pagination({ page, pages, total, limit, onChange }) {
  return <div className="pagination"><span>Showing {total ? (page - 1) * limit + 1 : 0}–{Math.min(page * limit, total)} of {total}</span><div className="pagination-actions"><button className="page-button" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button><button className="page-button" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button></div></div>
}
