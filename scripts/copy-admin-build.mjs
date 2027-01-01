import { cpSync, mkdirSync } from 'node:fs'

mkdirSync('frontend/dist/admin', { recursive: true })
cpSync('admin/dist', 'frontend/dist/admin', { recursive: true })
