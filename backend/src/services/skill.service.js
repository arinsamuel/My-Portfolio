import { getDb } from '../config/database.js'
import { ObjectId } from 'mongodb'

export function skillsCollection() {
  return getDb().collection('skills')
}

export function serializeSkill(skill) {
  return {
    id: skill._id.toString(),
    name: skill.name,
    icon: skill.icon,
    category: skill.category,
    order: skill.order,
    visible: skill.visible,
  }
}
