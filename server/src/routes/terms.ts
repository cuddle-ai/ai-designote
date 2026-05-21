import { Router } from 'express'
import { eq } from 'drizzle-orm'
import { db } from '../db'
import { terms } from '../db/schema'

const router = Router()

// DELETE /api/terms/:id
router.delete('/:id', async (req, res) => {
  const termId = parseInt(req.params.id)
  await db.delete(terms).where(eq(terms.id, termId))
  res.json({ success: true })
})

export default router
