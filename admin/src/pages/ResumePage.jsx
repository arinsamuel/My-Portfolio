import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../services/authApi.js'
import { getResume, signResumeUpload, updateResume } from '../services/contentApi.js'

export default function ResumePage() {
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [resume, setResume] = useState({ url: '', filename: 'Resume' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    getResume().then(data => setResume(data.resume)).catch(requestError => setError(requestError.message))
  }, [])

  async function upload(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (file.type !== 'application/pdf') return setError('Only PDF files are allowed')
    if (file.size > 10 * 1024 * 1024) return setError('PDF must be 10 MB or smaller')
    setSaving(true)
    setError('')
    try {
      const { upload } = await signResumeUpload()
      const body = new FormData()
      body.append('file', file)
      body.append('api_key', upload.apiKey)
      body.append('timestamp', String(upload.timestamp))
      body.append('folder', upload.folder)
      body.append('allowed_formats', 'pdf')
      body.append('signature', upload.signature)
      const response = await fetch(`https://api.cloudinary.com/v1_1/${upload.cloudName}/raw/upload`, { method: 'POST', body })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error?.message || 'Resume upload failed')
      const next = { url: result.secure_url, filename: file.name }
      await updateResume(next)
      setResume(next)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    try { await logout() } finally { navigate('/login', { replace: true }) }
  }

  return (
    <main className="admin-shell dashboard-shell">
      <aside className="sidebar">
        <div className="brand">&lt;Arin /&gt;</div>
        <nav aria-label="Admin navigation">
          <Link className="nav-item" to="/">Dashboard</Link>
          <Link className="nav-item" to="/projects">Projects</Link>
          <Link className="nav-item" to="/skills">Skills</Link>
          <Link className="nav-item active" to="/resume">Resume</Link>
          <Link className="nav-item" to="/availability">Availability</Link>
        </nav>
        <button className="logout-button" type="button" onClick={handleLogout} disabled={loggingOut}>{loggingOut ? 'Logging out...' : 'Logout'}</button>
      </aside>
      <section className="dashboard-content projects-admin">
        <header className="dashboard-header"><div><span className="section-tag">Content</span><h1>Resume</h1></div></header>
        {error && <div className="error-message" role="alert">{error}</div>}
        <div className="project-form">
          {resume.url && <p className="muted"><a href={resume.url} target="_blank" rel="noopener noreferrer">Current resume: {resume.filename}</a></p>}
          <label className="image-field">Upload PDF<input ref={fileRef} type="file" accept="application/pdf" onChange={upload} disabled={saving} /><small>PDF only. Maximum 10 MB.</small></label>
          {saving && <p className="muted">Uploading resume...</p>}
        </div>
      </section>
    </main>
  )
}
