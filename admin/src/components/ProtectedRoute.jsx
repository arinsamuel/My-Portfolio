import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { getCurrentAdmin } from '../services/authApi.js'

export default function ProtectedRoute() {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    getCurrentAdmin()
      .then(() => active && setStatus('authenticated'))
      .catch(() => active && setStatus('unauthenticated'))
    return () => {
      active = false
    }
  }, [])

  if (status === 'loading') {
    return (
      <main className="admin-shell">
        <div className="loading-card">Checking session...</div>
      </main>
    )
  }

  return status === 'authenticated'
    ? <Outlet />
    : <Navigate to="/login" replace />
}
