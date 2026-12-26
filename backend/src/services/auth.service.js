import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { ObjectId } from 'mongodb'
import { env } from '../config/env.js'
import { getDb } from '../config/database.js'

export function adminsCollection() {
  return getDb().collection('admins')
}

export async function authenticateAdmin(email, password) {
  const admin = await adminsCollection().findOne({ email })
  if (!admin) return null

  const passwordMatches = await bcrypt.compare(password, admin.passwordHash)
  return passwordMatches ? admin : null
}

export function signAdminToken(admin) {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured')
  }
  return jwt.sign(
    { sub: admin._id.toString(), email: admin.email, role: 'admin' },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  )
}

export async function findAdminById(id) {
  if (!ObjectId.isValid(id)) return null
  return adminsCollection().findOne(
    { _id: new ObjectId(id) },
    { projection: { passwordHash: 0 } },
  )
}

export function publicAdmin(admin) {
  return {
    id: admin._id.toString(),
    email: admin.email,
  }
}
