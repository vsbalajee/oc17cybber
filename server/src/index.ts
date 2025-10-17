import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';

import leadsRouter from './routes/leads';
import vulnRouter from './routes/vuln_reports';
import incidentsRouter from './routes/incidents';
import postsRouter from './routes/posts';
import pagesRouter from './routes/pages';
import { accessLogger, errorLogger } from './middleware/logger';

dotenv.config();

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 4000;

// Middlewares
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(accessLogger);

// CORS
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,https://www.kagtiles.com').split(',').map(s => s.trim());
app.use(cors({ origin: (origin, cb) => {
  if (!origin) return cb(null, true);
  if (allowedOrigins.includes(origin)) return cb(null, true);
  return cb(new Error('Not allowed by CORS'));
}}));

// Rate limiting
const limiter = rateLimit({ windowMs: 60 * 1000, max: 30 });
app.use('/api/', limiter);

// Static uploads
const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(path.join(process.cwd(), uploadDir)));

// Routes
app.use('/api/leads', leadsRouter);
app.use('/api/vuln_reports', vulnRouter);
app.use('/api/incidents', incidentsRouter);
app.use('/api/posts', postsRouter);
app.use('/api/pages', pagesRouter);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Error logging
app.use(errorLogger);

// Generic error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack || err);
  res.status(500).json({ error: 'internal_error' });
});

app.listen(port, () => console.info(`KAG Tiles API listening on port ${port}`));
