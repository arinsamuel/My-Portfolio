import { Router } from 'express'
import authRoutes from './auth.routes.js'
import projectRoutes from './projects.routes.js'
import skillRoutes from './skills.routes.js'
import resumeRoutes from './resume.routes.js'
import availabilityRoutes from './availability.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/projects', projectRoutes)
router.use('/skills', skillRoutes)
router.use('/resume', resumeRoutes)
router.use('/availability', availabilityRoutes)

export default router
