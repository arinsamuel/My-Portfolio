import { Router } from 'express'
import { requireAdmin } from '../middlewares/auth.middleware.js'
import {
  listPublicProjects,
  listAdminProjects,
  createProject,
  updateProject,
  deleteProject,
  signProjectUpload,
} from '../controllers/project.controller.js'

const router = Router()

router.get('/', listPublicProjects)
router.get('/admin', requireAdmin, listAdminProjects)
router.post('/', requireAdmin, createProject)
router.post('/sign-upload', requireAdmin, signProjectUpload)
router.patch('/:id', requireAdmin, updateProject)
router.delete('/:id', requireAdmin, deleteProject)

export default router
