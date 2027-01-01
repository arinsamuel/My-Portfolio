import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../services/authApi.js'
import { getAvailability, updateAvailability } from '../services/contentApi.js'

export default function AvailabilityPage() {
  const navigate = useNavigate()
  const [openToWork, setOpenToWork] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    getAvailability().then(data => setOpenToWork(data.openToWork)).catch(requestError => setError(requestError.message))
  }, [])

  async function save(next) {
    setSaving(true)
    setError('')
    try {
      await updateAvailability(next)
      setOpenToWork(next)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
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
          <Link className="nav-item" to="/resume">Resume</Link>
          <Link className="nav-item active" to="/availability">Availability</Link>
        </nav>
        <button className="logout-button" type="button" onClick={handleLogout} disabled={loggingOut}>{loggingOut ? 'Logging out...' : 'Logout'}</button>
      </aside>
      <section className="dashboard-content projects-admin">
        <header className="dashboard-header"><div><span className="section-tag">Content</span><h1>Availability</h1></div></header>
        {error && <div className="error-message" role="alert">{error}</div>}
        <div className="project-form">
          <label className="checkbox-field">
            <input type="checkbox" checked={openToWork} onChange={event => save(event.target.checked)} disabled={saving} />
            Open to work
          </label>
          <p className="muted">{openToWork ? 'The availability badges are visible.' : 'The availability badges are hidden.'}</p>
        </div>
      </section>
    </main>
  )
}
