import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../services/authApi.js'
import { createSkill, deleteSkill, listSkills, updateSkill } from '../services/contentApi.js'

const icons = ['React', 'Node', 'Express', 'MongoDB', 'Redux', 'TypeScript', 'JavaScript', 'Tailwind', 'Next.js', 'GitHub', 'Better Auth', 'Git', 'Firebase', 'Framer']
const categories = ['Frontend', 'Backend', 'Database', 'Tools']
const emptyForm = { name: '', icon: 'React', category: 'Frontend', order: 0, visible: true }

export default function SkillsPage() {
  const navigate = useNavigate()
  const [skills, setSkills] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)

  async function loadSkills() {
    setLoading(true)
    setError('')
    try {
      const data = await listSkills()
      setSkills(Array.isArray(data.skills) ? data.skills : [])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadSkills() }, [])

  function setField(event) {
    const { name, type, checked, value } = event.target
    setForm(current => ({
      ...current,
      [name]: type === 'checkbox' ? checked : name === 'order' ? Number(value) : value,
    }))
  }

  function beginAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  function beginEdit(skill) {
    setEditingId(skill.id)
    setForm({ name: skill.name, icon: skill.icon, category: skill.category, order: skill.order, visible: skill.visible })
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editingId) await updateSkill(editingId, form)
      else await createSkill(form)
      await loadSkills()
      beginAdd()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(skill) {
    if (!window.confirm(`Delete "${skill.name}"?`)) return
    setSaving(true)
    try {
      await deleteSkill(skill.id)
      await loadSkills()
      if (editingId === skill.id) beginAdd()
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
          <Link className="nav-item active" to="/skills">Skills</Link>
          <Link className="nav-item" to="/resume">Resume</Link>
          <Link className="nav-item" to="/availability">Availability</Link>
        </nav>
        <button className="logout-button" type="button" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </aside>
      <section className="dashboard-content projects-admin">
        <header className="dashboard-header"><div><span className="section-tag">Content</span><h1>Skills</h1></div><button className="primary-button small-button" type="button" onClick={beginAdd}>Add skill</button></header>
        {error && <div className="error-message" role="alert">{error}</div>}
        <form className="project-form" onSubmit={submit}>
          <div className="form-grid">
            <label>Name<input name="name" value={form.name} onChange={setField} required /></label>
            <label>Icon<select name="icon" value={form.icon} onChange={setField}>{icons.map(icon => <option key={icon}>{icon}</option>)}</select></label>
            <label>Category<select name="category" value={form.category} onChange={setField}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
            <label>Order<input name="order" type="number" min="0" value={form.order} onChange={setField} required /></label>
            <label className="checkbox-field"><input name="visible" type="checkbox" checked={form.visible} onChange={setField} /> Visible</label>
          </div>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving...' : editingId ? 'Save changes' : 'Create skill'}</button>
        </form>
        {loading ? <div className="loading-card">Loading skills...</div> : (
          <div className="projects-admin-list">
            {skills.map(skill => (
              <article className="project-admin-row" key={skill.id}>
                <div className="project-admin-info">
                  <h2>{skill.name}</h2>
                  <p>{skill.category} · {skill.icon} · Order {skill.order} · {skill.visible ? 'Visible' : 'Hidden'}</p>
                </div>
                <div className="project-admin-actions">
                  <button type="button" onClick={() => beginEdit(skill)}>Edit</button>
                  <button className="danger-button" type="button" onClick={() => remove(skill)} disabled={saving}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
