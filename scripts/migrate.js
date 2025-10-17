/* eslint-disable no-console */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const sqlPath = path.join(__dirname, '..', 'migrations', '001_create_schema.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

const DATABASE_URL = (process.env.NODE_ENV === 'test') ? (process.env.TEST_DATABASE_URL || process.env.DATABASE_URL) : process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL (or TEST_DATABASE_URL) is not set. Aborting migrations.');
  process.exit(1);
}

(async () => {
  const pool = new Pool({ connectionString: DATABASE_URL });
  try {
    console.log('Running migration: 001_create_schema.sql');
    await pool.query(sql);
    console.log('Migration applied successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
