import { ObjectId } from 'mongodb'
import { getDb } from '../config/database.js'

export function projectsCollection() {
  return getDb().collection('projects')
}

export function listPublishedProjects() {
  return projectsCollection()
    .find({ published: true })
    .sort({ order: 1, createdAt: 1 })
    .toArray()
}

export function listAllProjects() {
  return projectsCollection()
    .find({})
    .sort({ order: 1, createdAt: 1 })
    .toArray()
}

export function findProjectById(id) {
  return projectsCollection().findOne({ _id: new ObjectId(id) })
}

export function serializeProject(project) {
  return {
    id: project._id.toString(),
    title: project.title,
    type: project.type,
    description: project.description,
    features: project.features,
    techTags: project.techTags,
    image: project.image,
    liveUrl: project.liveUrl,
    githubUrl: project.githubUrl,
    order: project.order,
    published: project.published,
  }
}
