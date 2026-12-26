import { Router } from 'express'
import { requireAdmin } from '../middlewares/auth.middleware.js'
import { getAvailability, updateAvailability } from '../controllers/availability.controller.js'

const router = Router()

router.get('/', getAvailability)
router.put('/', requireAdmin, updateAvailability)

export default router
