const express = require('express');
const fs = require('fs');
const path = require('path');
const morgan = require('morgan');
const { body, validationResult } = require('express-validator');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');
const db = require('./db');
const mailer = require('./mailer');
const { securityHeaders, corsMiddleware, createRateLimiter, sanitizeRequestMiddleware } = require('./middleware/security');
const { writeAudit } = require('./middleware/audit');
require('dotenv').config();

const app = express();
const PORT = parseInt(process.env.PORT || '4000', 10);

// Ensure upload dir exists
const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Middlewares
app.use(securityHeaders());
app.use(corsMiddleware());
app.use(createRateLimiter());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(sanitizeRequestMiddleware);
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

// Serve uploads (read-only) - in production prefer signed URLs from object storage.
app.use('/uploads', express.static(path.join(__dirname, '..', UPLOAD_DIR), { index: false, dotfiles: 'deny' }));

// Multer setup for attachments
const maxBytes = parseInt(process.env.MAX_UPLOAD_BYTES || '10485760', 10); // default 10MB
const allowedMimes = (process.env.ALLOWED_UPLOAD_MIMES || 'application/pdf,application/zip').split(',').map(s => s.trim());

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: maxBytes },
  fileFilter: (req, file, cb) => {
    if (allowedMimes.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Invalid file type'));
  }
});

// Health
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// POST /api/leads
app.post(
  '/api/leads',
  [
    body('name').trim().isLength({ min: 1, max: 200 }).withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('company').optional().isLength({ max: 200 }),
    body('phone').optional().isLength({ max: 40 }),
    body('message').isLength({ min: 1, max: 4000 }).withMessage('Message required'),
    body('consent').isBoolean().withMessage('Consent must be boolean'),
    body('source').optional().isIn(['contact', 'quote', 'training', 'resource']).withMessage('Invalid source')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, email, company, phone, message, consent, source } = req.body;

    try {
      const insert = `INSERT INTO leads(id, name, company, email, phone, message, source, consent, created_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, now()) RETURNING id`;
      const result = await db.query(insert, [name, company || null, email, phone || null, message, source || 'contact', consent]);
      const leadId = result.rows[0].id;

      // Audit
      await writeAudit({ type: 'lead:create', resource_id: leadId, ip: req.ip, user_agent: req.get('user-agent'), payload: { source: source || 'contact' } });

      // Acknowledgement email (best-effort)
      const subject = 'Thank you for contacting KAG Tiles';
      const text = `Hi ${name},\n\nThank you for contacting KAG Tiles. We have received your request and will follow up soon.\n\n— KAG Tiles`;
      mailer.sendAcknowledgement(email, subject, text, `<p>Hi ${name},</p><p>Thank you for contacting <strong>KAG Tiles</strong>. We have received your request and will follow up soon.</p>`);

      return res.status(201).json({ id: leadId });
    } catch (err) {
      logger.error('Error saving lead: %o', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// POST /api/vulnerabilities
app.post(
  '/api/vulnerabilities',
  upload.single('attachment'),
  [
    body('reporter_name').optional().isLength({ max: 200 }),
    body('reporter_email').isEmail().withMessage('Valid reporter email required'),
    body('summary').isLength({ min: 10, max: 4000 }).withMessage('Summary required'),
    body('product_affected').optional().isLength({ max: 500 }),
    body('severity_guess').optional().isIn(['low', 'medium', 'high', 'critical'])
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ errors: errors.array() });
    }

    const { reporter_name, reporter_email, summary, product_affected, severity_guess } = req.body;
    let attachmentUrl = null;

    if (req.file) {
      attachmentUrl = `/uploads/${req.file.filename}`; // serve from /uploads
    }

    try {
      const insert = `INSERT INTO vuln_reports(id, reporter_name, reporter_email, summary, product_affected, severity_guess, attachment_url, status, created_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, 'new', now()) RETURNING id`;
      const result = await db.query(insert, [reporter_name || null, reporter_email, summary, product_affected || null, severity_guess || 'low', attachmentUrl]);
      const reportId = result.rows[0].id;

      // Audit
      await writeAudit({ type: 'vuln:create', resource_id: reportId, ip: req.ip, user_agent: req.get('user-agent'), payload: { severity_guess } });

      // Acknowledgement
      const subject = 'Vulnerability report received — KAG Tiles';
      const text = `Thank you. Your vulnerability report (ID: ${reportId}) has been received and will be triaged.`;
      mailer.sendAcknowledgement(reporter_email, subject, text, `<p>Thank you. Your vulnerability report (ID: <strong>${reportId}</strong>) has been received and will be triaged.</p>`);

      return res.status(201).json({ id: reportId });
    } catch (err) {
      logger.error('Error saving vuln report: %o', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// POST /api/incidents
app.post(
  '/api/incidents',
  [
    body('org_name').isLength({ min: 1, max: 300 }).withMessage('Organization name required'),
    body('contact_email').isEmail().withMessage('Contact email required'),
    body('short_description').isLength({ min: 10, max: 4000 }).withMessage('Description required'),
    body('category').isIn(['ransomware', 'compromise', 'phishing', 'other']).withMessage('Invalid category')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { org_name, contact_email, short_description, category } = req.body;

    try {
      const insert = `INSERT INTO incidents(id, org_name, contact_email, short_description, category, created_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, now()) RETURNING id`;
      const result = await db.query(insert, [org_name, contact_email, short_description, category]);
      const incidentId = result.rows[0].id;

      // Audit
      await writeAudit({ type: 'incident:create', resource_id: incidentId, ip: req.ip, user_agent: req.get('user-agent'), payload: { category } });

      // Acknowledgement
      const subject = 'Incident intake received — KAG Tiles';
      const text = `We have received your incident report (ID: ${incidentId}). Our team will reach out to the contact email provided.`;
      mailer.sendAcknowledgement(contact_email, subject, text, `<p>We have received your incident report (ID: <strong>${incidentId}</strong>). Our team will reach out to the contact email provided.</p>`);

      return res.status(201).json({ id: incidentId });
    } catch (err) {
      logger.error('Error saving incident: %o', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Global error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error: %o', err);
  if (!res.headersSent) res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info('KAG Tiles backend listening on port %d', PORT);
});
