import crypto from 'node:crypto'
import { env } from '../config/env.js'
import { resumeSchema } from '../validators/content.validator.js'
import { getSetting, setSetting } from '../services/content.service.js'
import { AppError } from '../utils/appError.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getResume = asyncHandler(async (req, res) => {
  const resume = await getSetting('resume', {
    url: 'https://drive.google.com/file/d/1EHfF8bcdWE1mirgV6venQ7keziqgK5DP/view?usp=sharing',
    filename: 'Resume',
  })
  res.json({ success: true, resume })
})

export const updateResume = asyncHandler(async (req, res) => {
  const resume = resumeSchema.parse(req.body)
  await setSetting('resume', resume)
  res.json({ success: true, resume })
})

export const signResumeUpload = asyncHandler(async (req, res) => {
  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    throw new AppError('Cloudinary is not configured', 500)
  }
  const timestamp = Math.floor(Date.now() / 1000)
  const params = {
    allowed_formats: 'pdf',
    folder: env.cloudinaryResumeUploadFolder,
    timestamp,
  }
  const signatureBase = Object.keys(params).sort()
    .map(key => `${key}=${params[key]}`)
    .join('&')
  const signature = crypto.createHash('sha1')
    .update(`${signatureBase}${env.cloudinaryApiSecret}`)
    .digest('hex')
  res.json({
    success: true,
    upload: {
      cloudName: env.cloudinaryCloudName,
      apiKey: env.cloudinaryApiKey,
      folder: env.cloudinaryResumeUploadFolder,
      timestamp,
      signature,
      allowedFormats: ['pdf'],
      maxFileSize: 10 * 1024 * 1024,
    },
  })
})
