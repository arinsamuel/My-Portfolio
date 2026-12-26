import { z } from 'zod'
import { ObjectId } from 'mongodb'

export const skillObjectIdSchema = z.object({
  id: z.string().refine(value => ObjectId.isValid(value), 'Invalid ObjectId'),
}).strict()

export const skillCreateSchema = z.object({
  name: z.string().trim().min(1).max(80),
  icon: z.enum([
    'React', 'Node', 'Express', 'MongoDB', 'Redux', 'TypeScript',
    'JavaScript', 'Tailwind', 'Next.js', 'GitHub', 'Better Auth', 'Git',
    'Firebase', 'Framer',
  ]),
  category: z.enum(['Frontend', 'Backend', 'Database', 'Tools']),
  order: z.number().int().min(0).max(9999),
  visible: z.boolean(),
}).strict()

export const skillUpdateSchema = skillCreateSchema.partial()
