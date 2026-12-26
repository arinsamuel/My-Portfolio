import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '../services/authApi.js'
import {
  createProject,
  deleteProject,
  listProjects,
  signProjectUpload,
  updateProject,
} from '../services/projectApi.js'

const emptyForm = {
  title: '',
  type: '',
  description: '',
  features: '',
  techTags: '',
  image: '',
  liveUrl: '',
  githubUrl: '',
  order: 0,
  published: true,
}

function formFromProject(project) {
  return {
    title: project.title,
    type: project.type,
    description: project.description,
    features: Array.isArray(project.features) ? project.features.join('\n') : '',
    techTags: Array.isArray(project.techTags) ? project.techTags.join(', ') : '',
    image: project.image,
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    order: project.order,
    published: project.published,
  }
}

function FieldError({ field, fieldErrors }) {
  return fieldErrors[field]
    ? <small className="field-error">{fieldErrors[field]}</small>
    : null
}

export default function ProjectsPage() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loggingOut, setLoggingOut] = useState(false)

  async function loadProjects() {
    setLoading(true)
    setError('')
    try {
      const data = await listProjects()
      setProjects(Array.isArray(data.projects) ? data.projects.map(project => ({
        ...project,
        features: Array.isArray(project.features) ? project.features : [],
        techTags: Array.isArray(project.techTags) ? project.techTags : [],
      })) : [])
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  function applyRequestErrors(requestError) {
    const nextErrors = {}
    for (const issue of requestError.details || []) {
      const path = Array.isArray(issue.path) ? issue.path.join('.') : ''
      if (!path) continue
      const friendly = {
        title: 'Enter a project title',
        type: 'Enter a project type',
        description: 'Enter a project description',
        features: 'Add at least one feature',
        techTags: 'Add at least one tech tag',
        image: 'Upload an image or enter an image URL',
        liveUrl: 'Enter a valid live URL',
        githubUrl: 'Enter a valid GitHub URL',
        order: 'Enter a whole number for the display order',
        published: 'Published must be true or false',
      }
      nextErrors[path] = friendly[path] || issue.message
    }
    setFieldErrors(nextErrors)
  }

  function setField(event) {
    const { name, type, checked, value } = event.target
    setForm(current => ({
      ...current,
      [name]: type === 'checkbox' ? checked : name === 'order' ? Number(value) : value,
    }))
    setFieldErrors(current => ({ ...current, [name]: undefined }))
  }

  function beginAdd() {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
    setFieldErrors({})
  }

  function beginEdit(project) {
    setEditingId(project.id)
    setForm(formFromProject(project))
    setError('')
    setFieldErrors({})
  }

  async function uploadImage(file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Only JPG, PNG and WebP images are allowed')
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be 5 MB or smaller')
    }

    const { upload } = await signProjectUpload()
    const body = new FormData()
    body.append('file', file)
    body.append('api_key', upload.apiKey)
    body.append('timestamp', String(upload.timestamp))
    body.append('folder', upload.folder)
    body.append('allowed_formats', 'jpg,png,webp')
    body.append('signature', upload.signature)

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${upload.cloudName}/image/upload`,
      { method: 'POST', body },
    )
    const result = await response.json()
    if (!response.ok) throw new Error(result.error?.message || 'Image upload failed')
    setForm(current => ({ ...current, image: result.secure_url }))
  }

  async function handleFile(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setSaving(true)
    setError('')
    try {
      await uploadImage(file)
    } catch (requestError) {
      setError(requestError.message)
      applyRequestErrors(requestError)
      setFieldErrors(current => ({
        ...current,
        image: 'Cloudinary is not configured. Upload an image URL instead.',
      }))
    } finally {
      setSaving(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  async function submitProject(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setFieldErrors({})
    try {
      const payload = {
        ...form,
        features: form.features.split('\n').map(item => item.trim()).filter(Boolean),
        techTags: form.techTags.split(',').map(item => item.trim()).filter(Boolean),
      }
      const nextErrors = {}
      if (!payload.title) nextErrors.title = 'Title is required'
      if (!payload.type) nextErrors.type = 'Type is required'
      if (!payload.description) nextErrors.description = 'Description is required'
      if (payload.features.length === 0) nextErrors.features = 'Add at least one feature'
      if (payload.techTags.length === 0) nextErrors.techTags = 'Add at least one tech tag'
      if (!payload.image) nextErrors.image = 'Upload an image or enter an image URL'
      if (!payload.liveUrl) nextErrors.liveUrl = 'Live URL is required'
      if (!payload.githubUrl) nextErrors.githubUrl = 'GitHub URL is required'
      if (!Number.isInteger(payload.order) || payload.order < 0) nextErrors.order = 'Order must be zero or a positive number'
      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors)
        setError('Please fix the highlighted fields')
        return
      }
      if (editingId) {
        await updateProject(editingId, payload)
      } else {
        await createProject(payload)
      }
      await loadProjects()
      beginAdd()
    } catch (requestError) {
      setError(requestError.message)
      applyRequestErrors(requestError)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(project) {
    if (!window.confirm(`Delete "${project.title}"?`)) return
    setSaving(true)
    setError('')
    try {
      await deleteProject(project.id)
      await loadProjects()
      if (editingId === project.id) beginAdd()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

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
          <Link className="nav-item active" to="/projects">Projects</Link>
          <Link className="nav-item" to="/skills">Skills</Link>
          <Link className="nav-item" to="/resume">Resume</Link>
          <Link className="nav-item" to="/availability">Availability</Link>
        </nav>
        <button className="logout-button" type="button" onClick={handleLogout} disabled={loggingOut}>
          {loggingOut ? 'Logging out...' : 'Logout'}
        </button>
      </aside>

      <section className="dashboard-content projects-admin">
        <header className="dashboard-header">
          <div>
            <span className="section-tag">Content</span>
            <h1>Projects</h1>
          </div>
          <button className="primary-button small-button" type="button" onClick={beginAdd}>Add project</button>
        </header>

        {error && <div className="error-message" role="alert">{error}</div>}

        <form className="project-form" onSubmit={submitProject}>
          <div className="form-grid">
            <label>Title<input name="title" value={form.title} onChange={setField} required /><FieldError field="title" fieldErrors={fieldErrors} /></label>
            <label>Type<input name="type" value={form.type} onChange={setField} required /><FieldError field="type" fieldErrors={fieldErrors} /></label>
            <label className="full-field">Description<textarea name="description" value={form.description} onChange={setField} required /><FieldError field="description" fieldErrors={fieldErrors} /></label>
            <label className="full-field">Features<textarea name="features" value={form.features} onChange={setField} placeholder="One feature per line" required /><FieldError field="features" fieldErrors={fieldErrors} /></label>
            <label className="full-field">Tech tags<input name="techTags" value={form.techTags} onChange={setField} placeholder="React, Node.js, MongoDB" required /><FieldError field="techTags" fieldErrors={fieldErrors} /></label>
            <label>Live URL<input name="liveUrl" type="url" value={form.liveUrl} onChange={setField} required /><FieldError field="liveUrl" fieldErrors={fieldErrors} /></label>
            <label>GitHub URL<input name="githubUrl" type="url" value={form.githubUrl} onChange={setField} required /><FieldError field="githubUrl" fieldErrors={fieldErrors} /></label>
            <label>Order<input name="order" type="number" min="0" value={form.order} onChange={setField} required /><FieldError field="order" fieldErrors={fieldErrors} /></label>
            <label className="checkbox-field"><input name="published" type="checkbox" checked={form.published} onChange={setField} /> Published</label>
          </div>

          <div className="image-field">
            {form.image && <img src={form.image} alt="Project preview" />}
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} />
            <small>JPG, PNG or WebP. Maximum 5 MB.</small>
            <label>Image URL<input name="image" type="text" value={form.image} onChange={setField} placeholder="/images/project.png or https://..." /><FieldError field="image" fieldErrors={fieldErrors} /></label>
          </div>

          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create project'}
          </button>
        </form>

        {loading ? (
          <div className="loading-card">Loading projects...</div>
        ) : (
          <div className="projects-admin-list">
            {projects.map(project => (
              <article className="project-admin-row" key={project.id}>
                <img src={project.image} alt="" />
                <div className="project-admin-info">
                  <h2>{project.title}</h2>
                  <p>{project.type} · Order {project.order} · {project.published ? 'Published' : 'Draft'}</p>
                </div>
                <div className="project-admin-actions">
                  <button type="button" onClick={() => beginEdit(project)}>Edit</button>
                  <button className="danger-button" type="button" onClick={() => handleDelete(project)} disabled={saving}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
