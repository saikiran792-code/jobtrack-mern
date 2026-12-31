import { useEffect, useState } from 'react'
import { cloneElement } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ErrorState, PageHeading } from '../components/Ui'
import { getErrorMessage } from '../services/api'
import { jobService } from '../services/jobService'
import { dateForApi, employmentTypes, inputDate, statuses } from '../utils/jobs'

const blankJob = { company: '', position: '', status: 'saved', location: '', employmentType: 'full-time', source: '', url: '', salaryMin: '', salaryMax: '', currency: 'USD', notes: '', appliedAt: '', followUpAt: '' }

export function JobFormPage({ edit = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [fields, setFields] = useState(blankJob)
  const [loading, setLoading] = useState(edit)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    if (!edit) return
    let active = true
    jobService.get(id).then(({ data }) => {
      if (active) setFields({
        ...blankJob,
        ...data,
        salaryMin: data.salaryMin ?? '',
        salaryMax: data.salaryMax ?? '',
        appliedAt: inputDate(data.appliedAt),
        followUpAt: inputDate(data.followUpAt),
      })
    }).catch((requestError) => { if (active) { setError(getErrorMessage(requestError, 'This application could not be loaded.')); setLoadError(true) } })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [edit, id])

  function update(event) {
    setFields((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  async function submit(event) {
    event.preventDefault()
    const minimum = fields.salaryMin === '' ? null : Number(fields.salaryMin)
    const maximum = fields.salaryMax === '' ? null : Number(fields.salaryMax)
    if (minimum !== null && maximum !== null && minimum > maximum) return setError('Minimum salary cannot be higher than maximum salary.')
    if (fields.url && !/^https?:\/\//i.test(fields.url)) return setError('Job URL must begin with http:// or https://.')

    const payload = {
      company: fields.company.trim(), position: fields.position.trim(), status: fields.status,
      location: fields.location.trim(), employmentType: fields.employmentType,
      source: fields.source.trim(), url: fields.url.trim(), salaryMin: minimum, salaryMax: maximum,
      currency: fields.currency.trim().toUpperCase(), notes: fields.notes,
      appliedAt: dateForApi(fields.appliedAt), followUpAt: dateForApi(fields.followUpAt),
    }
    if (new TextEncoder().encode(JSON.stringify(payload)).byteLength > 9000) {
      return setError('These details exceed the API request size. Shorten the notes and try again.')
    }
    setPending(true)
    setError('')
    try {
      const response = edit ? await jobService.update(id, payload) : await jobService.create(payload)
      const jobId = response.data?._id || id
      navigate(`/applications/${jobId}`, { replace: true, state: { notice: edit ? 'Application updated.' : 'Application added.' } })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your changes could not be saved.'))
    } finally { setPending(false) }
  }

  return <div className="page-wrap">
    <PageHeading title={edit ? 'Edit application' : 'Add application'} description={edit ? 'Update the details for this opportunity.' : 'Capture the details now. You can update them at any time.'}>
      <Link className="btn btn-secondary" to={edit ? `/applications/${id}` : '/applications'}><ArrowLeft size={15} /> Cancel</Link>
    </PageHeading>
    {error && !loadError && <div className="notice" role="alert" style={{ maxWidth: 820, margin: '0 auto 14px' }}>{error}</div>}
    {loading ? <div className="skeleton" /> : loadError ? <ErrorState message={error} /> : <section className="panel form-panel"><form className="panel-body" onSubmit={submit}>
      <div className="form-section-title">Role details</div>
      <div className="form-grid">
        <Field label="Company" required><input name="company" value={fields.company} onChange={update} maxLength={120} required placeholder="e.g. Acme Inc." /></Field>
        <Field label="Position" required><input name="position" value={fields.position} onChange={update} maxLength={120} required placeholder="e.g. Product designer" /></Field>
        <Field label="Status"><select name="status" value={fields.status} onChange={update}>{statuses.map((status) => <option value={status} key={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select></Field>
        <Field label="Employment type"><select name="employmentType" value={fields.employmentType} onChange={update}>{employmentTypes.map((type) => <option value={type} key={type}>{type.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}</select></Field>
        <Field label="Location"><input name="location" value={fields.location} onChange={update} maxLength={120} placeholder="City, state or remote" /></Field>
        <Field label="Source"><input name="source" value={fields.source} onChange={update} maxLength={120} placeholder="Where you found this role" /></Field>
        <Field label="Job URL" className="span-two"><input name="url" type="url" value={fields.url} onChange={update} maxLength={2048} placeholder="https://company.com/careers/role" /></Field>
      </div>
      <div className="form-divider" />
      <div className="form-section-title">Compensation & dates</div>
      <div className="form-grid">
        <Field label="Minimum salary"><input name="salaryMin" type="number" min="0" step="any" value={fields.salaryMin} onChange={update} placeholder="0" /></Field>
        <Field label="Maximum salary"><input name="salaryMax" type="number" min="0" step="any" value={fields.salaryMax} onChange={update} placeholder="0" /></Field>
        <Field label="Currency"><input name="currency" value={fields.currency} onChange={update} minLength={3} maxLength={3} pattern="[A-Za-z]{3}" title="Enter a three-letter currency code" required /></Field>
        <Field label="Date applied"><input name="appliedAt" type="date" value={fields.appliedAt} onChange={update} /></Field>
        <Field label="Follow-up date"><input name="followUpAt" type="date" value={fields.followUpAt} onChange={update} /></Field>
        <Field label="Notes" className="span-two"><textarea name="notes" value={fields.notes} onChange={update} maxLength={10000} placeholder="Interview notes, contacts, or next steps…" /></Field>
      </div>
      <div className="form-actions"><Link className="btn btn-secondary" to={edit ? `/applications/${id}` : '/applications'}>Cancel</Link><button className="btn btn-primary" type="submit" disabled={pending}>{pending ? <><span className="spinner" /> Saving…</> : <><Save size={15} /> {edit ? 'Save changes' : 'Save application'}</>}</button></div>
    </form></section>}
  </div>
}

function Field({ label, required = false, className = '', children }) {
  const id = `job-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
  return <div className={`field ${className}`}><label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>{cloneElement(children, { id })}</div>
}
