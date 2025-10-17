import morgan from 'morgan';
import fs from 'fs';
import path from 'path';
import { Request, Response } from 'express';

// Simple access log to logs/access.log
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
const accessLogStream = fs.createWriteStream(path.join(logsDir, 'access.log'), { flags: 'a' });

export const accessLogger = morgan('combined', { stream: accessLogStream });

export function errorLogger(err: any, req: Request, res: Response, next: any) {
  const msg = `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${err?.message || err}`;
  fs.appendFileSync(path.join(logsDir, 'errors.log'), msg + '\n');
  next(err);
}
