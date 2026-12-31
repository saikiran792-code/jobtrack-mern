import { BriefcaseBusiness, CircleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { companyInitial, statusLabel } from '../utils/jobs'

export function StatusBadge({ status = 'saved' }) {
  return <span className={`status-badge status-${status}`}>{statusLabel(status)}</span>
}

export function CompanyMark({ company }) {
  return <span className="company-monogram" aria-hidden="true">{companyInitial(company)}</span>
}

export function PageHeading({ title, description, children }) {
  return <header className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{children && <div className="heading-actions">{children}</div>}</header>
}

export function EmptyState({ title, description, action, to = '/applications/new' }) {
  return <div className="empty-state">
    <span className="empty-icon"><BriefcaseBusiness size={20} /></span>
    <h3>{title}</h3>
    <p>{description}</p>
    {action && <Link className="btn btn-primary" to={to}>{action}</Link>}
  </div>
}

export function ErrorState({ message, onRetry }) {
  return <div className="inline-error"><CircleAlert size={17} /><span>{message}</span>{onRetry && <button className="btn btn-secondary" onClick={onRetry}>Try again</button>}</div>
}

export function LoadingPanel() {
  return <div className="skeleton" role="status" aria-label="Loading applications" />
}
