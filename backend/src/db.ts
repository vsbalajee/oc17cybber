import pkg from 'pg';
import dotenv from 'dotenv';
import pino from 'pino';

dotenv.config();
const log = pino({ level: process.env.LOG_LEVEL || 'info' });

const { Pool } = pkg;
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  log.error('DATABASE_URL is not set');
  process.exit(1);
}

export const pool = new Pool({ connectionString });

export async function query(text: string, params?: any[]) {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    log.debug({ text, duration, rowCount: res.rowCount }, 'db query');
    return res;
  } catch (err) {
    log.error({ err, text }, 'db error');
    throw err;
  }
}
