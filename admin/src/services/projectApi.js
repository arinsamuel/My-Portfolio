async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    ...options,
  })
  const body = await response.json().catch(() => ({ success: false, message: 'Unable to read server response' }))
  if (!response.ok) {
    const error = new Error(body.message || 'Request failed')
    error.details = body.details
    throw error
  }
  return body
}

export function listProjects() {
  return request('/projects/admin')
}

export function createProject(project) {
  return request('/projects', { method: 'POST', body: JSON.stringify(project) })
}

export function updateProject(id, project) {
  return request(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(project) })
}

export function deleteProject(id) {
  return request(`/projects/${id}`, { method: 'DELETE' })
}

export function signProjectUpload() {
  return request('/projects/sign-upload', { method: 'POST', body: JSON.stringify({}) })
}
