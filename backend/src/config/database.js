import { MongoClient } from 'mongodb'
import { env } from './env.js'

const globalState = globalThis

if (!globalState.__portfolioMongo) {
  globalState.__portfolioMongo = {
    client: null,
    db: null,
    connecting: null,
  }
}

const state = globalState.__portfolioMongo

export function isMongoConfigured() {
  return Boolean(env.mongoUri)
}

export async function connectMongo() {
  if (state.db) return state.db
  if (!isMongoConfigured()) {
    throw new Error('MONGODB_URI is not configured')
  }
  if (state.connecting) return state.connecting

  state.connecting = (async () => {
    state.client = new MongoClient(env.mongoUri)
    await state.client.connect()
    state.db = state.client.db(env.mongoDbName)
    return state.db
  })()

  try {
    return await state.connecting
  } finally {
    state.connecting = null
  }
}

export function getDb() {
  if (!state.db) {
    throw new Error('Database is not connected')
  }
  return state.db
}

export async function closeMongo() {
  if (state.client) {
    await state.client.close()
  }
  state.client = null
  state.db = null
  state.connecting = null
}
