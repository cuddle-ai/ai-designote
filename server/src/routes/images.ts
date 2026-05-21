import { Router } from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { eq, and } from 'drizzle-orm'
import { db } from '../db'
import { weeks, images, terms } from '../db/schema'
import { analyzeImage } from '../services/vision'

const router = Router()

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../uploads'),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`)
  },
})
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } })

// POST /api/images/upload
router.post('/upload', upload.single('image'), async (req, res) => {
  const { year, week, dayOfWeek } = req.body
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

  let [weekRow] = await db.select().from(weeks)
    .where(and(eq(weeks.year, parseInt(year)), eq(weeks.weekNumber, parseInt(week))))

  if (!weekRow) {
    ;[weekRow] = await db.insert(weeks)
      .values({ year: parseInt(year), weekNumber: parseInt(week) })
      .returning()
  }

  const [image] = await db.insert(images).values({
    weekId: weekRow.id,
    dayOfWeek: parseInt(dayOfWeek),
    filePath: req.file.filename,
  }).returning()

  res.json({ ...image, terms: [] })
})

// POST /api/images/:id/analyze
router.post('/:id/analyze', async (req, res) => {
  const imageId = parseInt(req.params.id)
  const [image] = await db.select().from(images).where(eq(images.id, imageId))
  if (!image) return res.status(404).json({ error: 'Image not found' })

  try {
    const results = await analyzeImage(image.filePath)
    const inserted = await db.insert(terms).values(
      results.map((t, i) => ({
        imageId,
        label: t.label,
        description: t.description,
        position: i,
      }))
    ).returning()
    res.json(inserted)
  } catch (err) {
    console.error('Image analysis failed:', err)
    res.status(500).json({ error: 'Analysis failed' })
  }
})

// DELETE /api/images/:id
router.delete('/:id', async (req, res) => {
  const imageId = parseInt(req.params.id)
  const [image] = await db.select().from(images).where(eq(images.id, imageId))
  if (!image) return res.status(404).json({ error: 'Image not found' })

  const uploadPath = path.join(__dirname, '../../uploads', image.filePath)
  if (fs.existsSync(uploadPath)) fs.unlinkSync(uploadPath)

  await db.delete(images).where(eq(images.id, imageId))
  res.json({ success: true })
})

export default router
