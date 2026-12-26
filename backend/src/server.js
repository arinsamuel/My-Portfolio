import { app } from './app.js'
import { env } from './config/env.js'
import { connectMongo, closeMongo } from './config/database.js'

const server = app.listen(env.port, () => {
  console.log(`Server listening on http://localhost:${env.port}`)
})

if (env.mongoUri) {
  connectMongo().catch(error => {
    console.error(`MongoDB connection failed: ${error.message}`)
  })
}

async function shutdown(signal) {
  console.log(`${signal} received`)
  await closeMongo()
  server.close(() => process.exit(0))
}

process.once('SIGINT', () => shutdown('SIGINT'))
process.once('SIGTERM', () => shutdown('SIGTERM'))
