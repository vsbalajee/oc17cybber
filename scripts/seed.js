/* eslint-disable no-console */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const sqlPath = path.join(__dirname, '..', 'seeds', 'seed_website_kag_tiles.sql');
const sql = fs.readFileSync(sqlPath, 'utf8');

const DATABASE_URL = (process.env.NODE_ENV === 'test') ? (process.env.TEST_DATABASE_URL || process.env.DATABASE_URL) : process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL (or TEST_DATABASE_URL) is not set. Aborting seed.');
  process.exit(1);
}

(async () => {
  const pool = new Pool({ connectionString: DATABASE_URL });
  try {
    console.log('Applying seeds: seed_website_kag_tiles.sql');
    await pool.query(sql);
    console.log('Seed applied successfully.');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
