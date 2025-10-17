const { Pool } = require('pg');
const url = require('url');
const logger = require('./logger');
require('dotenv').config();

if (!process.env.DATABASE_URL) {
  logger.error('DATABASE_URL is not set in environment');
  throw new Error('DATABASE_URL required');
}

// Create a pg Pool using DATABASE_URL. This keeps usage parameterized and safe.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // If your DB requires SSL in production enable rejection appropriately
  // ssl: { rejectUnauthorized: false }
});

pool.on('error', (err) => {
  logger.error('Unexpected error on idle pg client', err);
  process.exit(-1);
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
