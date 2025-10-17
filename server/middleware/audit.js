const crypto = require('crypto');
const db = require('../db');
const logger = require('../logger');
require('dotenv').config();

const AUDIT_SALT = process.env.AUDIT_SALT || 'dev_salt_change_me';

async function writeAudit({ type, resource_id, ip, user_agent, payload }) {
  try {
    const ipHash = crypto.createHash('sha256').update((ip || '') + AUDIT_SALT).digest('hex');
    const now = new Date();

    const query = `INSERT INTO audit_logs(id, event_type, resource_id, ip_hash, user_agent, payload, created_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, now())`;

    await db.query(query, [type, resource_id || null, ipHash, user_agent || null, JSON.stringify(payload || {})]);
  } catch (err) {
    // Audit failure should not block primary flow; log error
    logger.error('Failed to write audit log: %o', err);
  }
}

module.exports = { writeAudit };
