import { z } from 'zod'
import { ObjectId } from 'mongodb'

const objectIdSchema = z.string().refine(value => ObjectId.isValid(value), 'Invalid ObjectId')

export const objectIdParamSchema = z.object({
  id: objectIdSchema,
}).strict()

export const projectCreateSchema = z.object({
  title: z.string().trim().min(1).max(120),
  type: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(2000),
  features: z.array(z.string().trim().min(1).max(300)).min(1).max(30),
  techTags: z.array(z.string().trim().min(1).max(60)).min(1).max(30),
  image: z.string().trim().min(1).max(2000),
  liveUrl: z.string().trim().url().max(2000),
  githubUrl: z.string().trim().url().max(2000),
  order: z.number().int().min(0).max(9999),
  published: z.boolean(),
}).strict()

export const projectUpdateSchema = projectCreateSchema.partial()
