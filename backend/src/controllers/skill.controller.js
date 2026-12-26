import { ObjectId } from 'mongodb'
import { skillCreateSchema, skillUpdateSchema, skillObjectIdSchema } from '../validators/skill.validator.js'
import { skillsCollection, serializeSkill } from '../services/skill.service.js'
import { AppError } from '../utils/appError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const listPublicSkills = asyncHandler(async (req, res) => {
  const skills = await skillsCollection()
    .find({ visible: true })
    .sort({ order: 1, createdAt: 1 })
    .toArray()
  res.json({ success: true, skills: skills.map(serializeSkill) })
})

export const listAdminSkills = asyncHandler(async (req, res) => {
  const skills = await skillsCollection()
    .find({})
    .sort({ order: 1, createdAt: 1 })
    .toArray()
  res.json({ success: true, skills: skills.map(serializeSkill) })
})

export const createSkill = asyncHandler(async (req, res) => {
  const input = skillCreateSchema.parse(req.body)
  const now = new Date()
  try {
    const result = await skillsCollection().insertOne({ ...input, createdAt: now, updatedAt: now })
    const skill = await skillsCollection().findOne({ _id: result.insertedId })
    res.status(201).json({ success: true, skill: serializeSkill(skill) })
  } catch (error) {
    if (error?.code === 11000) throw new AppError('A skill with this name already exists', 409)
    throw error
  }
})

export const updateSkill = asyncHandler(async (req, res) => {
  const { id } = skillObjectIdSchema.parse(req.params)
  const input = skillUpdateSchema.parse(req.body)
  if (Object.keys(input).length === 0) throw new AppError('At least one skill field is required', 400)
  const result = await skillsCollection().findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...input, updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (!result) throw new AppError('Skill not found', 404)
  res.json({ success: true, skill: serializeSkill(result) })
})

export const deleteSkill = asyncHandler(async (req, res) => {
  const { id } = skillObjectIdSchema.parse(req.params)
  const result = await skillsCollection().deleteOne({ _id: new ObjectId(id) })
  if (result.deletedCount === 0) throw new AppError('Skill not found', 404)
  res.json({ success: true, message: 'Skill deleted' })
})
