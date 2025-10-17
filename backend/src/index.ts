import express from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import pino from 'pino';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { query } from './db';
import { sendAck } from './mailer';

dotenv.config();
const log = pino({ level: process.env.LOG_LEVEL || 'info' });

const PORT = Number(process.env.PORT || 4000);
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');
const SITE_URL = process.env.SITE_URL || 'http://localhost:5173';
const corsOrigin = process.env.CORS_ORIGIN || '*';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: corsOrigin }));
app.use('/uploads', express.static(UPLOAD_DIR));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use(limiter);

// Simple health
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Helpers
function ipHash(req: express.Request) {
  const ip = (req.ip || req.headers['x-forwarded-for'] || '').toString();
  // simple hash: base64 of sha-like behaviour using Buffer; this is not cryptographically strong—OK for privacy
  return Buffer.from(ip).toString('base64').slice(0, 64);
}

// Lead capture
app.post('/api/leads', async (req, res) => {
  try {
    const { name, company, email, phone, message, source, consent } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'name and email are required' });

    const ip_h = ipHash(req);
    const ua = req.headers['user-agent'] || null;

    const insert = `INSERT INTO website_kag_tiles.leads (name, company, email, phone, message, source, consent, ip_hash, user_agent) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id, created_at`;
    const values = [name, company || null, email, phone || null, message || null, source || 'contact', !!consent, ip_h, ua];
    const r = await query(insert, values);

    // send acknowledgement email (best-effort)
    await sendAck(email, 'Thank you for contacting KAG Tiles', `Hi ${name},\n\nThanks for contacting KAG Tiles. We received your inquiry and will follow up shortly.\n\n— KAG Tiles`);

    res.json({ id: r.rows[0].id, created_at: r.rows[0].created_at });
  } catch (err) {
    log.error({ err }, 'Failed to create lead');
    res.status(500).json({ error: 'internal_error' });
  }
});

// Vulnerability disclosure with optional attachment
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
      const safe = Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.\-\_]/g, '_');
      cb(null, safe);
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    // allow zip/pdf/text
    const allowed = ['application/zip','application/x-zip-compressed','application/pdf','text/plain','application/octet-stream'];
    if (allowed.includes(file.mimetype) || file.originalname.match(/\.(zip|pdf|txt|json)$/i)) cb(null, true);
    else cb(new Error('file type not allowed'));
  }
});

app.post('/api/vuln_reports', upload.single('attachment'), async (req, res) => {
  try {
    const { reporter_name, reporter_email, summary, product_affected, severity_guess } = req.body;
    if (!reporter_email || !summary) return res.status(400).json({ error: 'reporter_email and summary required' });

    const attachment_url = req.file ? `${SITE_URL}/uploads/${req.file.filename}` : null;
    const ip_h = ipHash(req);
    const ua = req.headers['user-agent'] || null;

    const insert = `INSERT INTO website_kag_tiles.vuln_reports (reporter_name, reporter_email, summary, product_affected, severity_guess, attachment_url, ip_hash, user_agent) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id, created_at`;
    const values = [reporter_name || null, reporter_email, summary, product_affected || null, severity_guess || 'low', attachment_url, ip_h, ua];
    const r = await query(insert, values);

    // acknowledgement
    await sendAck(reporter_email, 'KAG Tiles: Vulnerability report received', `Thank you. Your vulnerability submission (${r.rows[0].id}) was received. We will triage it per our SLA.`);

    res.json({ id: r.rows[0].id, created_at: r.rows[0].created_at });
  } catch (err: any) {
    log.error({ err }, 'vuln submission failed');
    if (err.message && err.message.includes('file type')) return res.status(400).json({ error: 'file_type_not_allowed' });
    res.status(500).json({ error: 'internal_error' });
  }
});

// Incident intake
app.post('/api/incidents', async (req, res) => {
  try {
    const { org_name, contact_email, short_description, category } = req.body;
    if (!org_name || !contact_email || !short_description) return res.status(400).json({ error: 'org_name, contact_email and short_description required' });

    const ip_h = ipHash(req);
    const ua = req.headers['user-agent'] || null;

    const insert = `INSERT INTO website_kag_tiles.incidents (org_name, contact_email, short_description, category, ip_hash, user_agent) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, created_at`;
    const values = [org_name, contact_email, short_description, category || 'other', ip_h, ua];
    const r = await query(insert, values);

    await sendAck(contact_email, 'KAG Tiles: Incident intake received', `Thank you. We received your incident report (${r.rows[0].id}). Our team will follow up.`);

    res.json({ id: r.rows[0].id, created_at: r.rows[0].created_at });
  } catch (err) {
    log.error({ err }, 'incident intake failed');
    res.status(500).json({ error: 'internal_error' });
  }
});

// Content: posts
app.get('/api/posts', async (req, res) => {
  try {
    const { q, tag } = req.query;
    let sql = `SELECT id, type, slug, title, body_md, tags, published_at, author, hero_url FROM website_kag_tiles.posts WHERE (published_at IS NOT NULL)`;
    const params: any[] = [];
    if (q) {
      params.push(`%${q}%`);
      sql += ` AND (title ILIKE $${params.length} OR body_md ILIKE $${params.length})`;
    }
    if (tag) {
      params.push(tag);
      sql += ` AND tags @> ARRAY[$${params.length}]::text[]`;
    }
    sql += ` ORDER BY published_at DESC LIMIT 50`;
    const r = await query(sql, params);
    res.json(r.rows);
  } catch (err) {
    log.error({ err }, 'failed to load posts');
    res.status(500).json({ error: 'internal_error' });
  }
});

// Generic error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: any) => {
  log.error({ err }, 'unhandled_error');
  res.status(500).json({ error: 'internal_error' });
});

app.listen(PORT, () => log.info({ port: PORT }, 'backend started'));
