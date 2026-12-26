import bcrypt from 'bcryptjs'
import { env } from '../config/env.js'
import { connectMongo, closeMongo } from '../config/database.js'

async function seedAdmin() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not configured')
  }
  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required')
  }

  const db = await connectMongo()
  const passwordHash = await bcrypt.hash(env.adminPassword, 12)
  const email = env.adminEmail.trim().toLowerCase()

  const result = await db.collection('admins').updateOne(
    { email },
    {
      $set: {
        email,
        passwordHash,
        role: 'admin',
        updatedAt: new Date(),
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true },
  )

  if (result.upsertedCount === 1) {
    console.log('Admin account created.')
  } else {
    console.log('Admin account updated.')
  }
}

seedAdmin()
  .catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await closeMongo()
  })
