import crypto from 'node:crypto'
import { ObjectId } from 'mongodb'
import { env } from '../config/env.js'
import { projectCreateSchema, projectUpdateSchema, objectIdParamSchema } from '../validators/project.validator.js'
import {
  projectsCollection,
  listPublishedProjects,
  listAllProjects,
  findProjectById,
  serializeProject,
} from '../services/project.service.js'
import { AppError } from '../utils/appError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const listPublicProjects = asyncHandler(async (req, res) => {
  const projects = await listPublishedProjects()
  res.json({ success: true, projects: projects.map(serializeProject) })
})

export const listAdminProjects = asyncHandler(async (req, res) => {
  const projects = await listAllProjects()
  res.json({ success: true, projects: projects.map(serializeProject) })
})

export const createProject = asyncHandler(async (req, res) => {
  const input = projectCreateSchema.parse(req.body)
  const now = new Date()
  const result = await projectsCollection().insertOne({
    ...input,
    createdAt: now,
    updatedAt: now,
  })
  const project = await findProjectById(result.insertedId.toString())
  res.status(201).json({ success: true, project: serializeProject(project) })
})

export const updateProject = asyncHandler(async (req, res) => {
  const { id } = objectIdParamSchema.parse(req.params)
  const input = projectUpdateSchema.parse(req.body)
  if (Object.keys(input).length === 0) {
    throw new AppError('At least one project field is required', 400)
  }

  const result = await projectsCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...input, updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (!result) throw new AppError('Project not found', 404)
  res.json({ success: true, project: serializeProject(result) })
})

export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = objectIdParamSchema.parse(req.params)
  const result = await projectsCollection().deleteOne({ _id: new ObjectId(id) })
  if (result.deletedCount === 0) throw new AppError('Project not found', 404)
  res.json({ success: true, message: 'Project deleted' })
})

export const signProjectUpload = asyncHandler(async (req, res) => {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new AppError('Cloudinary is not configured', 500)
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const params = {
    allowed_formats: 'jpg,png,webp',
    folder: env.cloudinaryUploadFolder,
    timestamp,
  }
  const signatureBase = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&')
  const signature = crypto
    .createHash('sha1')
    .update(`${signatureBase}${env.cloudinaryApiSecret}`)
    .digest('hex')

  res.json({
    success: true,
    upload: {
      cloudName: env.cloudinaryCloudName,
      apiKey: env.cloudinaryApiKey,
      folder: env.cloudinaryUploadFolder,
      timestamp,
      signature,
      allowedFormats: ['jpg', 'png', 'webp'],
      maxFileSize: 5 * 1024 * 1024,
    },
  })
})
