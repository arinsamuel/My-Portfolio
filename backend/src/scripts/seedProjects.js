import { env } from '../config/env.js'
import { connectMongo, closeMongo } from '../config/database.js'
import { projectsCollection } from '../services/project.service.js'

const projects = [
  {
    title: 'Aura Shop',
    type: 'eCommerce Website',
    description: 'A premium eCommerce experience with real-time inventory management, Stripe payment integration, and a sleek storefront UI.',
    features: ['Real-time inventory with WebSocket updates', 'Stripe payment gateway integration', 'Admin dashboard with sales analytics'],
    techTags: ['Next.js', 'Tailwind', 'JavaScript', 'MongoDB'],
    image: '/images/aurashop.png',
    liveUrl: 'https://vivid-ecommerce-ui9y.vercel.app/',
    githubUrl: 'https://github.com/arinsarker07-oss/vivid-ecommerce',
    order: 0,
    published: true,
  },
  {
    title: 'Anon Ecommerce Website',
    type: 'eCommerce Website',
    description: 'A privacy-first eCommerce platform enabling anonymous, secure shopping experiences with modern UX and robust backend infrastructure.',
    features: ['Anonymous user sessions with JWT-based authentication', 'Product filtering, cart management and order history', 'RESTful API with Express.js backend'],
    techTags: ['React', 'JavaScript', 'CSS', 'HTML'],
    image: '/images/ecomarce.png',
    liveUrl: 'https://arinsarker07-oss.github.io/ecommerce-website/#',
    githubUrl: 'https://github.com/arinsarker07-oss/ecommerce-website',
    order: 1,
    published: true,
  },
  {
    title: 'Friend Zone',
    type: 'Social Networking Platform',
    description: 'A full-featured social networking platform with real-time chat, post feed, friend requests, and interactive user profiles.',
    features: ['Real-time chat with Socket.io', 'Dynamic post feed with likes and comments', 'Friend request and notification system'],
    techTags: ['Next.js', 'Tailwind', 'Recharts', 'Vercel'],
    image: '/images/friendzone.png',
    liveUrl: 'https://friends-zone-theta.vercel.app/',
    githubUrl: 'https://github.com/arinsarker07-oss/Friend-Zone',
    order: 2,
    published: true,
  },
]

async function seedProjects() {
  if (!env.mongoUri) throw new Error('MONGODB_URI is not configured')
  await connectMongo()
  const collection = projectsCollection()
  await collection.createIndex({ title: 1 }, { unique: true })

  let inserted = 0
  for (const project of projects) {
    const now = new Date()
    const result = await collection.updateOne(
      { title: project.title },
      { $setOnInsert: { ...project, createdAt: now, updatedAt: now } },
      { upsert: true },
    )
    inserted += result.upsertedCount
  }
  console.log(`Project seed completed: ${inserted} inserted, ${projects.length - inserted} already existed`)
}

seedProjects()
  .catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(async () => closeMongo())
