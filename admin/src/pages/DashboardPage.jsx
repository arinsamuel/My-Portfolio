import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../services/authApi.js'
import { listProjects } from '../services/projectApi.js'
import { getAvailability, listSkills } from '../services/contentApi.js'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadOverview() {
    setLoading(true)
    setError('')
    try {
      const [projectData, skillData, availability] = await Promise.all([
        listProjects(),
        listSkills(),
        getAvailability(),
      ])
      const projects = Array.isArray(projectData.projects) ? projectData.projects : []
      const skills = Array.isArray(skillData.skills) ? skillData.skills : []
      setOverview({
        projects: projects.length,
        publishedProjects: projects.filter(project => project.published).length,
        skills: skills.length,
        visibleSkills: skills.filter(skill => skill.visible).length,
        openToWork: availability.openToWork,
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOverview()
  }, [])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <main className="admin-shell dashboard-shell">
      <aside className="sidebar">
        <div className="brand">&lt;Arin /&gt;</div>
        <nav aria-label="Admin navigation">
          <Link className="nav-item active" to="/" aria-current="page">Dashboard</Link>
          <Link className="nav-item" to="/projects">Projects</Link>
          <Link className="nav-item" to="/skills">Skills</Link>
          <Link className="nav-item" to="/resume">Resume</Link>
          <Link className="nav-item" to="/availability">Availability</Link>
        </nav>
        <button className="logout-button" type="button" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </aside>
      <section className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <span className="section-tag">Admin</span>
            <h1>Dashboard</h1>
          </div>
        </header>
        {error && (
          <div className="error-message dashboard-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={loadOverview}>Retry</button>
          </div>
        )}
        {loading ? (
          <div className="loading-card">Loading portfolio overview...</div>
        ) : overview && (
          <div className="dashboard-overview">
            <Link className="overview-card" to="/projects">
              <span>Projects</span>
              <strong>{overview.projects}</strong>
              <small>{overview.publishedProjects} published</small>
            </Link>
            <Link className="overview-card" to="/skills">
              <span>Skills</span>
              <strong>{overview.skills}</strong>
              <small>{overview.visibleSkills} visible</small>
            </Link>
            <Link className="overview-card" to="/availability">
              <span>Availability</span>
              <strong>{overview.openToWork ? 'Open' : 'Closed'}</strong>
              <small>{overview.openToWork ? 'Open to work' : 'Not available'}</small>
            </Link>
          </div>
        )}
      </section>
    </main>
  )
}
