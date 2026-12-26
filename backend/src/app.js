import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env.js'
import { connectMongo, isMongoConfigured } from './config/database.js'
import routes from './routes/index.js'
import { asyncHandler } from './utils/asyncHandler.js'
import { errorHandler, notFound } from './middlewares/error.middleware.js'

export const app = express()

if (env.trustProxy) {
  app.set('trust proxy', 1)
}

app.disable('x-powered-by')
app.use(helmet())
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin) return callback(null, true)
    if (env.corsOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('Origin not allowed by CORS'))
  },
}))
app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: false, limit: '100kb' }))
app.use(cookieParser())

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'ok',
    mongoConfigured: isMongoConfigured(),
  })
})

app.use(asyncHandler(async (req, res, next) => {
  await connectMongo()
  next()
}))

app.use('/api', routes)

app.use(notFound)
app.use(errorHandler)

export default app
