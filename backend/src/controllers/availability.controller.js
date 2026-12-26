import { availabilitySchema } from '../validators/content.validator.js'
import { getSetting, setSetting } from '../services/content.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getAvailability = asyncHandler(async (req, res) => {
  const openToWork = await getSetting('openToWork', true)
  res.json({ success: true, openToWork })
})

export const updateAvailability = asyncHandler(async (req, res) => {
  const { openToWork } = availabilitySchema.parse(req.body)
  await setSetting('openToWork', openToWork)
  res.json({ success: true, openToWork })
})
