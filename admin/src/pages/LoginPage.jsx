import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentAdmin, login } from '../services/authApi.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getCurrentAdmin()
      .then(() => navigate('/', { replace: true }))
      .catch(() => {})
  }, [navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="admin-shell login-shell">
      <form className="login-card" onSubmit={handleSubmit}>
        <span className="section-tag">Admin Access</span>
        <h1>Sign in</h1>
        <p className="muted">Manage the portfolio from a protected dashboard.</p>

        <label>
          Email
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={event => setEmail(event.target.value)}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={event => setPassword(event.target.value)}
            required
          />
        </label>

        {error && <div className="error-message" role="alert">{error}</div>}

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}
