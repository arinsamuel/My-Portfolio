import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

class AdminErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Admin application error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <main className="admin-shell login-shell">
          <div className="login-card" role="alert">
            <span className="section-tag">Admin error</span>
            <h1>Unable to display this page</h1>
            <p className="muted">{this.state.error.message || 'An unexpected error occurred.'}</p>
            <button className="primary-button" type="button" onClick={() => window.location.reload()}>
              Reload admin
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminErrorBoundary>
      <BrowserRouter basename="/admin">
        <App />
      </BrowserRouter>
    </AdminErrorBoundary>
  </StrictMode>,
)
