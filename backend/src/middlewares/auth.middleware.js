import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { findAdminById } from '../services/auth.service.js'
import { AppError } from '../utils/appError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const requireAdmin = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.admin_session
  if (!token) throw new AppError('Authentication required', 401)
  if (!env.jwtSecret) throw new AppError('JWT_SECRET is not configured', 500)

  let payload
  try {
    payload = jwt.verify(token, env.jwtSecret)
  } catch {
    throw new AppError('Invalid or expired session', 401)
  }

  const admin = await findAdminById(payload.sub)
  if (!admin) throw new AppError('Admin account not found', 401)

  req.admin = admin
  next()
})
