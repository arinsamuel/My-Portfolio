import { ZodError } from 'zod'
import { AppError } from '../utils/appError.js'

export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Route not found' })
}

export function errorHandler(error, req, res, next) {
  if (error instanceof SyntaxError && error.status === 400 && error.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON',
    })
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      details: error.issues,
    })
  }

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    })
  }

  console.error(error)
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  })
}
