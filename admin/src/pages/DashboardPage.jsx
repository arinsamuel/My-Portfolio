import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../services/authApi.js'

export default function DashboardPage() {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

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
          <Link className="nav-item" to="/">Dashboard</Link>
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
        <div className="empty-state">
          <p>Dashboard layout ready.</p>
        </div>
      </section>
    </main>
  )
}
