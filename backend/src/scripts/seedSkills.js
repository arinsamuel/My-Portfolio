import { env } from '../config/env.js'
import { connectMongo, closeMongo } from '../config/database.js'
import { skillsCollection } from '../services/skill.service.js'

const skills = [
  { name: 'React.js', icon: 'React', category: 'Frontend', order: 0, visible: true },
  { name: 'Node.js', icon: 'Node', category: 'Backend', order: 1, visible: true },
  { name: 'Express.js', icon: 'Express', category: 'Backend', order: 2, visible: true },
  { name: 'MongoDB', icon: 'MongoDB', category: 'Database', order: 3, visible: true },
  { name: 'Redux', icon: 'Redux', category: 'Frontend', order: 4, visible: true },
  { name: 'GitHub', icon: 'GitHub', category: 'Tools', order: 5, visible: true },
  { name: 'Better Auth', icon: 'Better Auth', category: 'Backend', order: 6, visible: true },
  { name: 'Next.js', icon: 'Next.js', category: 'Frontend', order: 7, visible: true },
  { name: 'TypeScript', icon: 'TypeScript', category: 'Frontend', order: 8, visible: true },
  { name: 'JavaScript', icon: 'JavaScript', category: 'Frontend', order: 9, visible: true },
  { name: 'Tailwind', icon: 'Tailwind', category: 'Frontend', order: 10, visible: true },
  { name: 'Git', icon: 'Git', category: 'Tools', order: 11, visible: true },
  { name: 'Firebase', icon: 'Firebase', category: 'Database', order: 12, visible: true },
  { name: 'Framer', icon: 'Framer', category: 'Frontend', order: 13, visible: true },
]

async function seedSkills() {
  if (!env.mongoUri) throw new Error('MONGODB_URI is not configured')
  await connectMongo()
  const collection = skillsCollection()
  await collection.createIndex({ name: 1 }, { unique: true })
  let inserted = 0
  for (const skill of skills) {
    const now = new Date()
    const result = await collection.updateOne(
      { name: skill.name },
      { $setOnInsert: { ...skill, createdAt: now, updatedAt: now } },
      { upsert: true },
    )
    inserted += result.upsertedCount
  }
  console.log(`Skill seed completed: ${inserted} inserted, ${skills.length - inserted} already existed`)
}

seedSkills()
  .catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => closeMongo())
