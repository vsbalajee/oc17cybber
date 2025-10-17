const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
const Joi = require('joi');
const pino = require('pino');
const db = require('./db');

const logger = pino({ level: process.env.LOG_LEVEL || 'info' });

const app = express();

// Security middlewares
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30 // limit each IP to 30 requests per windowMs
});
app.use(limiter);

// Simple file-upload storage (local). In production, use object storage (S3).
const uploadDir = path.join(__dirname, '..', 'uploads');
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Validation schemas
const contactSchema = Joi.object({
  name: Joi.string().max(200).required(),
  company: Joi.string().max(200).allow('', null),
  email: Joi.string().email().required(),
  phone: Joi.string().max(50).allow('', null),
  message: Joi.string().max(2000).required(),
  source: Joi.string().valid('contact', 'quote', 'training', 'resource').default('contact'),
  consent: Joi.boolean().valid(true).required()
});

app.post('/api/contact', async (req, res) => {
  try {
    const { error, value } = contactSchema.validate(req.body);
    if (error) {
      logger.warn({ err: error }, 'Contact validation failed');
      return res.status(400).json({ error: error.message });
    }

    const lead = await db.insertLead(value);
    logger.info({ lead_id: lead.id }, 'Lead captured');

    // In production, send email acknowledgement via SMTP / third-party provider.
    return res.status(201).json({ id: lead.id, message: 'Thank you. We will contact you shortly.' });
  } catch (err) {
    logger.error(err, 'Error in /api/contact');
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

const vulnSchema = Joi.object({
  reporter_name: Joi.string().max(200).allow('', null),
  reporter_email: Joi.string().email().required(),
  summary: Joi.string().max(1000).required(),
  product_affected: Joi.string().max(300).required(),
  severity_guess: Joi.string().valid('low', 'medium', 'high', 'critical').default('low')
});

app.post('/api/vuln', upload.single('attachment'), async (req, res) => {
  try {
    const payload = req.body;
    const { error, value } = vulnSchema.validate(payload);
    if (error) {
      logger.warn({ err: error }, 'Vuln validation failed');
      return res.status(400).json({ error: error.message });
    }

    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const record = await db.insertVulnReport({ ...value, attachment_url: attachmentUrl });
    logger.info({ vuln_id: record.id }, 'Vulnerability report created');

    return res.status(201).json({ id: record.id, message: 'Report received. We will triage it shortly.' });
  } catch (err) {
    logger.error(err, 'Error in /api/vuln');
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

const incidentSchema = Joi.object({
  org_name: Joi.string().max(300).required(),
  contact_email: Joi.string().email().required(),
  short_description: Joi.string().max(1500).required(),
  category: Joi.string().valid('ransomware', 'compromise', 'phishing', 'other').default('other')
});

app.post('/api/incident', async (req, res) => {
  try {
    const { error, value } = incidentSchema.validate(req.body);
    if (error) {
      logger.warn({ err: error }, 'Incident validation failed');
      return res.status(400).json({ error: error.message });
    }

    const incident = await db.insertIncident(value);
    logger.info({ incident_id: incident.id }, 'Incident received');

    return res.status(201).json({ id: incident.id, message: 'Incident received. Our team will follow up.' });
  } catch (err) {
    logger.error(err, 'Error in /api/incident');
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/posts', async (req, res) => {
  try {
    const { tag, q } = req.query;
    const posts = await db.getPosts({ tag, q });
    return res.json({ posts });
  } catch (err) {
    logger.error(err, 'Error in /api/posts');
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = app;
