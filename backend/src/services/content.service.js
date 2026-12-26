import { getDb } from '../config/database.js'

export function settingsCollection() {
  return getDb().collection('settings')
}

export async function getSetting(key, fallback) {
  const setting = await settingsCollection().findOne({ key })
  return setting?.value ?? fallback
}

export async function setSetting(key, value) {
  await settingsCollection().updateOne(
    { key },
    { $set: { key, value, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
    { upsert: true },
  )
}
