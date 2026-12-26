async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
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

export function listSkills() {
  return request('/skills/admin')
}
export function createSkill(skill) {
  return request('/skills', { method: 'POST', body: JSON.stringify(skill) })
}
export function updateSkill(id, skill) {
  return request(`/skills/${id}`, { method: 'PATCH', body: JSON.stringify(skill) })
}
export function deleteSkill(id) {
  return request(`/skills/${id}`, { method: 'DELETE' })
}

export function getResume() {
  return request('/resume')
}
export function signResumeUpload() {
  return request('/resume/sign-upload', { method: 'POST', body: JSON.stringify({}) })
}
export function updateResume(resume) {
  return request('/resume', { method: 'PUT', body: JSON.stringify(resume) })
}

export function getAvailability() {
  return request('/availability')
}
export function updateAvailability(openToWork) {
  return request('/availability', { method: 'PUT', body: JSON.stringify({ openToWork }) })
}
