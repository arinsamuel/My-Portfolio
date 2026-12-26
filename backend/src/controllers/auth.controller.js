import { env } from '../config/env.js'
import { loginSchema } from '../validators/auth.validator.js'
import { authenticateAdmin, publicAdmin, signAdminToken } from '../services/auth.service.js'
import { AppError } from '../utils/appError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export function cookieOptions() {
  const sameSite = ['lax', 'strict', 'none'].includes(env.cookieSameSite)
    ? env.cookieSameSite
    : 'lax'

  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  }
}

export const login = asyncHandler(async (req, res) => {
  const credentials = loginSchema.parse(req.body)
  const admin = await authenticateAdmin(credentials.email, credentials.password)

  if (!admin) {
    throw new AppError('Invalid email or password', 401)
  }

  const token = signAdminToken(admin)
  res.cookie('admin_session', token, cookieOptions())
  res.json({ success: true, admin: publicAdmin(admin) })
})

export function logout(req, res) {
  res.clearCookie('admin_session', {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: ['lax', 'strict', 'none'].includes(env.cookieSameSite)
      ? env.cookieSameSite
      : 'lax',
    path: '/',
  })
  res.json({ success: true, message: 'Logged out' })
}

export function me(req, res) {
  res.json({ success: true, admin: publicAdmin(req.admin) })
}
