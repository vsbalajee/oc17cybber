import express from 'express'
import dotenv from 'dotenv'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'
import { initDb } from './db.js'
import contactRouter from './routes/contact.js'
import logger from './logger.js'
import rateLimit from 'express-rate-limit'
import { errorHandler } from './middleware/errorHandler.js'

dotenv.config()

const PORT = process.env.PORT || 4000
const app = express()

app.use(helmet())
app.use(express.json({ limit: '6mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cors({ origin: process.env.SITE_URL || 'http://localhost:5173' }))
app.use(morgan('combined', { stream: logger.stream }))

// Basic rate limiting
const limiter = rateLimit({ windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 60000), max: Number(process.env.RATE_LIMIT_MAX || 30) })
app.use(limiter)

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.use('/api/contact', contactRouter)

// Generic error handler
app.use(errorHandler)

// Start server after DB init
initDb().then(() => {
  app.listen(PORT, () => {
    logger.info(`KAG Tiles server listening on ${PORT}`)
  })
}).catch((err) => {
  logger.error('Failed to initialize DB', err)
  process.exit(1)
})
