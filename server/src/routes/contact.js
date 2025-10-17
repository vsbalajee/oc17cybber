import express from 'express'
import { body, validationResult } from 'express-validator'
import pool from '../db.js'
import logger from '../logger.js'
import nodemailer from 'nodemailer'

const router = express.Router()

// POST /api/contact
router.post('/',
  body('name').trim().isLength({ min: 1 }).withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('message').optional().isLength({ max: 2000 }),
  body('consent').isBoolean(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() })

      const { name, company, email, phone, message, consent } = req.body

      const insertSql = `INSERT INTO website_kag_tiles.leads(id, name, company, email, phone, message, source, consent, created_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, now()) RETURNING id, created_at`

      const client = await pool.connect()
      try {
        const result = await client.query(insertSql, [name, company || null, email, phone || null, message || null, 'contact', consent])
        const inserted = result.rows[0]

        // Send acknowledgement email if SMTP configured
        if (process.env.SMTP_HOST && process.env.SMTP_USER) {
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS
            }
          })

          const mailOpts = {
            from: process.env.MAIL_FROM || 'KAG Tiles <no-reply@kagtiles.com>',
            to: email,
            subject: 'KAG Tiles — We received your request',
            text: `Hello ${name},\n\nThank you for contacting KAG Tiles. We received your request (id: ${inserted.id}). Our team will contact you shortly.\n\nRegards,\nKAG Tiles` 
          }

          transporter.sendMail(mailOpts).catch((err) => logger.warn('Failed to send acknowledgement email', { err: err.message }))
        }

        res.status(201).json({ id: inserted.id, created_at: inserted.created_at })
      } finally {
        client.release()
      }
    } catch (err) {
      next(err)
    }
  }
)

export default router
