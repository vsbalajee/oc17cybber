import pkg from 'pg'
import dotenv from 'dotenv'
import logger from './logger.js'

dotenv.config()
const { Pool } = pkg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10
})

export async function initDb() {
  try {
    const client = await pool.connect()
    await client.query('SELECT 1')
    client.release()
    logger.info('Postgres connection OK')
  } catch (err) {
    logger.error('Postgres connection failed', err)
    throw err
  }
}

export default pool
