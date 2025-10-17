const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const DATABASE_URL = (process.env.NODE_ENV === 'test') ? process.env.TEST_DATABASE_URL || process.env.DATABASE_URL : process.env.DATABASE_URL;
if (!DATABASE_URL) {
  // eslint-disable-next-line no-console
  console.warn('DATABASE_URL / TEST_DATABASE_URL is not set. DB operations will fail if used.');
}

const pool = new Pool({ connectionString: DATABASE_URL });

const SCHEMA = 'website_kag_tiles';

async function query(text, params) {
  return pool.query(text, params);
}

async function insertLead({ name, company, email, phone, message, source, consent }) {
  const res = await query(
    `INSERT INTO ${SCHEMA}.leads (name, company, email, phone, message, source, consent) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id, created_at`,
    [name, company || null, email, phone || null, message, source || 'contact', consent]
  );
  return res.rows[0];
}

async function insertVulnReport({ reporter_name, reporter_email, summary, product_affected, severity_guess, attachment_url }) {
  const res = await query(
    `INSERT INTO ${SCHEMA}.vuln_reports (reporter_name, reporter_email, summary, product_affected, severity_guess, attachment_url) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, status, created_at`,
    [reporter_name || null, reporter_email, summary, product_affected, severity_guess || 'low', attachment_url || null]
  );
  return res.rows[0];
}

async function insertIncident({ org_name, contact_email, short_description, category }) {
  const res = await query(
    `INSERT INTO ${SCHEMA}.incidents (org_name, contact_email, short_description, category) VALUES ($1,$2,$3,$4) RETURNING id, created_at`,
    [org_name, contact_email, short_description, category || 'other']
  );
  return res.rows[0];
}

async function getPosts({ tag, q } = {}) {
  let sql = `SELECT id, type, slug, title, body_md, tags, published_at, author, hero_url FROM ${SCHEMA}.posts WHERE true`;
  const params = [];
  if (q) {
    params.push(`%${q}%`);
    sql += ` AND (title ILIKE $${params.length} OR body_md ILIKE $${params.length})`;
  }
  if (tag) {
    params.push(tag);
    sql += ` AND $${params.length} = ANY(tags)`;
  }
  sql += ` ORDER BY published_at DESC`;
  const res = await query(sql, params);
  return res.rows;
}

async function close() {
  await pool.end();
}

module.exports = {
  query,
  insertLead,
  insertVulnReport,
  insertIncident,
  getPosts,
  close,
  pool,
  SCHEMA
};
