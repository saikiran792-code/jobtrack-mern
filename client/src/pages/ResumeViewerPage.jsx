import { useEffect, useState } from 'react'
import { ArrowLeft, Download } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorState, PageHeading } from '../components/Ui'
import { getErrorMessage } from '../services/api'
import { resumeService } from '../services/resumeService'

export function ResumeViewerPage() {
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    let objectUrl
    resumeService.getFile().then((file) => {
      if (!active) return
      objectUrl = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }))
      setUrl(objectUrl)
    }).catch((requestError) => {
      if (active) setError(getErrorMessage(requestError, 'Your resume could not be opened.'))
    })
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [])

  return <div className="page-wrap">
    <PageHeading title="See Resume" description="Your private PDF resume." >
      <div className="heading-actions">
        <Link className="btn btn-secondary" to="/settings/resume"><ArrowLeft size={15} /> Back to resume</Link>
        {url && <a className="btn btn-primary" href={url} download="resume.pdf"><Download size={15} /> Download</a>}
      </div>
    </PageHeading>
    {error ? <ErrorState message={error} /> : url ? <iframe className="resume-viewer" src={url} title="Your resume PDF" /> : <div className="app-loading"><span className="spinner" /> Loading resume</div>}
  </div>
}
