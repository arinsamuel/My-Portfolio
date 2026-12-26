import { z } from 'zod'

export const resumeSchema = z.object({
  url: z.string().trim().url().max(2000),
  filename: z.string().trim().min(1).max(160).optional(),
}).strict()

export const availabilitySchema = z.object({
  openToWork: z.boolean(),
}).strict()
