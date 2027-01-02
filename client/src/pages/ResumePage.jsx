import { useEffect, useRef, useState } from 'react'
import { FileText, Eye, Trash2, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeading } from '../components/Ui'
import { getErrorMessage } from '../services/api'
import { resumeService } from '../services/resumeService'

const MAX_SIZE = 2 * 1024 * 1024

export function ResumePage() {
  const inputRef = useRef(null)
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    resumeService.getInfo().then((response) => {
      if (active) setResume(response.resume)
    }).catch((requestError) => {
      if (!active) return
      if (requestError.response?.status === 404) setResume(null)
      else setError(getErrorMessage(requestError, 'Your resume could not be loaded.'))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  async function upload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setNotice('')
    if (!file.name.toLowerCase().endsWith('.pdf') || (file.type && file.type !== 'application/pdf')) {
      setError('Choose a PDF file.')
      return
    }
    if (file.size > MAX_SIZE) {
      setError('The PDF must be 2 MB or smaller.')
      return
    }
    setPending(true)
    try {
      const response = await resumeService.upload(file)
      setResume(response.resume)
      setNotice('Your resume was saved.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your resume could not be uploaded.'))
    } finally {
      setPending(false)
    }
  }

  async function remove() {
    if (!window.confirm('Delete your saved resume?')) return
    setPending(true)
    setError('')
    setNotice('')
    try {
      await resumeService.remove()
      setResume(null)
      setNotice('Your resume was deleted.')
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Your resume could not be deleted.'))
    } finally {
      setPending(false)
    }
  }

  return <div className="page-wrap">
    <PageHeading title="My resume" description="Keep a private PDF resume with your JobTrack account." />
    <section className="panel form-panel resume-panel">
      <div className="panel-body">
        {error && <div className="notice" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
        {notice && <div className="notice success" role="status" style={{ marginBottom: 16 }}>{notice}</div>}
        {loading ? <p className="resume-muted">Checking your saved resume…</p> : resume ? <div className="resume-summary">
          <span className="resume-file-icon"><FileText size={21} /></span>
          <div className="resume-file-details"><strong>{resume.filename}</strong><span>{(resume.size / 1024 / 1024).toFixed(2)} MB · Updated {new Date(resume.updatedAt).toLocaleDateString()}</span></div>
          <div className="resume-actions">
            <Link className="btn btn-secondary" to="/settings/resume/view"><Eye size={15} /> See Resume</Link>
            <button className="btn btn-danger" type="button" onClick={remove} disabled={pending}><Trash2 size={15} /> Delete</button>
          </div>
        </div> : <div className="resume-empty">
          <span className="resume-file-icon"><FileText size={21} /></span>
          <div><strong>No resume uploaded</strong><p>Choose a PDF up to 2 MB. It is stored with your account in MongoDB.</p></div>
        </div>}
        {!loading && <button className="btn btn-primary" type="button" onClick={() => inputRef.current?.click()} disabled={pending}>
          <Upload size={15} /> {pending ? 'Saving…' : resume ? 'Replace resume' : 'Upload resume'}
        </button>}
        <input ref={inputRef} className="visually-hidden" type="file" accept="application/pdf,.pdf" onChange={upload} aria-label="Choose a PDF resume" />
        <p className="resume-muted">PDF only · Maximum size 2 MB</p>
      </div>
    </section>
  </div>
}
