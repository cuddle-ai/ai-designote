import express from 'express'
import cors from 'cors'
import path from 'path'
import 'dotenv/config'
import weeksRouter from './routes/weeks'
import imagesRouter from './routes/images'
import termsRouter from './routes/terms'

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.use('/api/weeks', weeksRouter)
app.use('/api/images', imagesRouter)
app.use('/api/terms', termsRouter)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
