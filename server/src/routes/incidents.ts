import express from 'express';
import { query } from '../db';
import { sendMail } from '../mailer';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { org_name, contact_email, short_description, category, honeypot } = req.body;
    if (honeypot) return res.status(400).json({ error: 'bot' });
    if (!contact_email || !short_description) return res.status(400).json({ error: 'contact_email and short_description required' });

    const result = await query(`INSERT INTO website_kag_tiles.incidents (org_name, contact_email, short_description, category)
      VALUES ($1,$2,$3,$4) RETURNING *`, [org_name || null, contact_email, short_description, category || 'other']);

    const incident = result.rows[0];

    // Optional acknowledgement
    try {
      await sendMail(contact_email, `KAG Tiles: Incident Intake Received`, `We have received an incident intake for ${org_name || 'your organization'}. Our team will follow up.`);
    } catch (e) {
      console.error('Failed sending incident acknowledgement', e);
    }

    return res.status(201).json({ data: incident });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
