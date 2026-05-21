import { Router } from 'express'
import { eq, and, inArray } from 'drizzle-orm'
import { db } from '../db'
import { weeks, images, terms } from '../db/schema'

const router = Router()

// GET /api/weeks/:year/:week — 获取当周数据，不存在则自动创建
router.get('/:year/:week', async (req, res) => {
  const year = parseInt(req.params.year)
  const weekNumber = parseInt(req.params.week)

  let [week] = await db.select().from(weeks)
    .where(and(eq(weeks.year, year), eq(weeks.weekNumber, weekNumber)))

  if (!week) {
    ;[week] = await db.insert(weeks).values({ year, weekNumber }).returning()
  }

  const weekImages = await db.select().from(images).where(eq(images.weekId, week.id))
  const imageIds = weekImages.map(i => i.id)

  const allTerms = imageIds.length > 0
    ? await db.select().from(terms).where(inArray(terms.imageId, imageIds))
    : []

  const result = {
    ...week,
    images: weekImages.map(img => ({
      ...img,
      terms: allTerms.filter(t => t.imageId === img.id).sort((a, b) => a.position - b.position),
    })).sort((a, b) => a.position - b.position),
  }

  res.json(result)
})

// POST /api/weeks/:year/:week/note
router.post('/:year/:week/note', async (req, res) => {
  const year = parseInt(req.params.year)
  const weekNumber = parseInt(req.params.week)
  const { note } = req.body

  const [updated] = await db.update(weeks)
    .set({ note })
    .where(and(eq(weeks.year, year), eq(weeks.weekNumber, weekNumber)))
    .returning()

  res.json(updated)
})

// PATCH /api/weeks/:year/:week/height
router.patch('/:year/:week/height', async (req, res) => {
  const year = parseInt(req.params.year)
  const weekNumber = parseInt(req.params.week)
  const { noteHeight } = req.body

  const [updated] = await db.update(weeks)
    .set({ noteHeight })
    .where(and(eq(weeks.year, year), eq(weeks.weekNumber, weekNumber)))
    .returning()

  res.json(updated)
})

export default router
