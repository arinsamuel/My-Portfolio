import { Router } from 'express'
import { requireAdmin } from '../middlewares/auth.middleware.js'
import {
  listPublicSkills,
  listAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skill.controller.js'

const router = Router()

router.get('/', listPublicSkills)
router.get('/admin', requireAdmin, listAdminSkills)
router.post('/', requireAdmin, createSkill)
router.patch('/:id', requireAdmin, updateSkill)
router.delete('/:id', requireAdmin, deleteSkill)

export default router
