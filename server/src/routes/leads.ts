import express from 'express';
import { query } from '../db';
import { sendMail } from '../mailer';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, company, email, phone, message, source, consent, honeypot } = req.body;
    // Basic validation
    if (honeypot) return res.status(400).json({ error: 'bot' });
    if (!name || !email) return res.status(400).json({ error: 'name and email required' });

    const result = await query(`INSERT INTO website_kag_tiles.leads (name, company, email, phone, message, source, consent)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`, [name, company || null, email, phone || null, message || null, source || 'contact', consent === true || consent === 'true']);

    const lead = result.rows[0];

    // Send acknowledgement email if configured
    try {
      await sendMail(lead.email, `Thanks for contacting KAG Tiles`, `Hello ${lead.name},\n\nThank you for contacting KAG Tiles. We received your request and will follow up soon.\n\nRegards,\nKAG Tiles`);
    } catch (e) {
      console.error('Failed sending acknowledgement:', e);
    }

    return res.status(201).json({ data: lead });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;
