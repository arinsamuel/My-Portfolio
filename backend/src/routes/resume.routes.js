import { Router } from 'express'
import { requireAdmin } from '../middlewares/auth.middleware.js'
import { getResume, updateResume, signResumeUpload } from '../controllers/resume.controller.js'

const router = Router()

router.get('/', getResume)
router.post('/sign-upload', requireAdmin, signResumeUpload)
router.put('/', requireAdmin, updateResume)

export default router
